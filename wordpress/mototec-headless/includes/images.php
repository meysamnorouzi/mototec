<?php
/**
 * Image output for the headless store.
 *
 * 1. New uploads: WordPress saves every resized copy (thumbnail, medium, large…) as WebP
 *    when the server's image library can write WebP. The uploaded original stays as it was.
 *    WebP photos are usually 25-35% smaller than JPEG at the same quality.
 *    Older uploads switch after "Regenerate Thumbnails" (plugin) or `wp media regenerate`.
 * 2. The API sends each image's srcset, width and height, so the store loads a small copy
 *    on phones and keeps the image's space before it arrives (no layout jump).
 */

if (!defined('ABSPATH')) {
    exit;
}

add_filter('image_editor_output_format', 'mototec_webp_output_format');

function mototec_webp_output_format($formats) {
    static $supported = null;
    if ($supported === null) {
        $supported = function_exists('wp_image_editor_supports')
            && wp_image_editor_supports(['mime_type' => 'image/webp']);
    }
    if ($supported) {
        $formats['image/jpeg'] = 'image/webp';
        $formats['image/png'] = 'image/webp';
    }
    return $formats;
}

/** A WebP copy can be a little softer than JPEG at the same number; 82 keeps product photos sharp. */
add_filter('wp_editor_set_quality', 'mototec_webp_quality', 10, 2);

function mototec_webp_quality($quality, $mime_type = '') {
    return $mime_type === 'image/webp' ? 82 : $quality;
}

/**
 * The 'large' copy with everything the store needs to show it well.
 * Returns null when the attachment has no image.
 */
function mototec_image_data($attachment_id, $fallback_alt) {
    $attachment_id = (int) $attachment_id;
    $large = $attachment_id ? wp_get_attachment_image_src($attachment_id, 'large') : false;
    if (!$large || empty($large[0])) {
        return null;
    }
    $alt = (string) get_post_meta($attachment_id, '_wp_attachment_image_alt', true);
    $image = [
        'src' => $large[0],
        'alt' => $alt !== '' ? $alt : (string) $fallback_alt,
    ];
    if (!empty($large[1]) && !empty($large[2])) {
        $image['width'] = (int) $large[1];
        $image['height'] = (int) $large[2];
    }
    $srcset = wp_get_attachment_image_srcset($attachment_id, 'large');
    if (is_string($srcset) && $srcset !== '') {
        $image['srcset'] = $srcset;
    }
    return $image;
}
