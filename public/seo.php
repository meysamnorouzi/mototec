<?php
/**
 * Mototec SEO router for cPanel.
 *
 * `npm run build` makes a static site, so every post, product and category address is
 * served by one shared HTML shell that loads its content in the browser. Search engines
 * and link previews need the real title, description, canonical address and content in
 * the first HTML. This file reads the item from the WordPress API, writes those into the
 * shell and sends it. It also serves /sitemap.xml with every post, product and category.
 *
 * .htaccess sends these addresses here:
 *   /blog/  /shop/  /blog/<slug>/  /blog/category/<slug>/  /product/<slug>/  /shop/<slug>/  /sitemap.xml  /feed.xml  /llms.txt
 *
 * Settings come from seo-config.json, which `npm run build` writes next to this file.
 */

declare(strict_types=1);

const MOTOTEC_CACHE_TTL = 300;

$config = mototec_config();
$path = mototec_request_path();

if ($path === '/sitemap.xml') {
    mototec_sitemap($config);
    exit;
}
if ($path === '/feed.xml') {
    mototec_feed($config);
    exit;
}
if ($path === '/llms.txt') {
    mototec_llms($config);
    exit;
}

// One address per page: /blog/x -> /blog/x/ (the static build uses trailing slashes).
if (substr($path, -1) !== '/') {
    $query = (string) parse_url((string) ($_SERVER['REQUEST_URI'] ?? ''), PHP_URL_QUERY);
    mototec_redirect(mototec_encode_path($path) . '/' . ($query !== '' ? '?' . $query : ''));
}

$parts = array_values(array_filter(explode('/', $path), 'strlen'));

if ($parts === ['blog']) {
    mototec_blog_index($config);
} elseif ($parts === ['shop']) {
    mototec_shop_index($config);
} elseif (count($parts) === 3 && $parts[0] === 'blog' && $parts[1] === 'category') {
    mototec_blog_category($config, $parts[2]);
} elseif (count($parts) === 2 && $parts[0] === 'blog') {
    mototec_post($config, $parts[1]);
} elseif (count($parts) === 2 && $parts[0] === 'product') {
    mototec_product($config, $parts[1]);
} elseif (count($parts) === 2 && $parts[0] === 'shop') {
    mototec_shop_category($config, $parts[1]);
} else {
    mototec_not_found_page($config);
}
exit;

/* ------------------------------------------------------------------ pages */

function mototec_post(array $config, string $slug): void
{
    $posts = mototec_api_all($config, 'posts');
    if ($posts === null) {
        mototec_unavailable($config, 'blog/_/index.html');
    }
    $post = mototec_find($posts, $slug);
    if ($post === null) {
        mototec_not_found($config, 'blog/_/index.html');
    }

    $categories = mototec_api_list($config, 'post-categories') ?? [];
    $url = mototec_url($config, '/blog/' . mototec_slug_path($post['slug']) . '/');
    $title = mototec_text($post['title'] ?? '');
    $excerpt = mototec_text($post['excerpt'] ?? '');
    $description = mototec_description($excerpt !== '' ? $excerpt : (string) ($post['content'] ?? ''));
    $image = mototec_image_url($config, $post['image']['src'] ?? '');
    $imageAlt = mototec_text($post['image']['alt'] ?? '') ?: $title;
    $primary = $post['categories'][0] ?? null;
    $author = mototec_author($config, (string) ($post['author'] ?? ''));

    $crumbs = [['خانه', mototec_url($config, '/')], ['بلاگ', mototec_url($config, '/blog/')]];
    if ($primary) {
        foreach (mototec_trail($categories, (string) $primary['slug']) as $term) {
            $crumbs[] = [mototec_text($term['name']), mototec_url($config, '/blog/category/' . mototec_slug_path($term['slug']) . '/')];
        }
    }
    $crumbs[] = [$title, $url];

    $article = [
        '@type' => 'BlogPosting',
        '@id' => $url . '#article',
        'mainEntityOfPage' => $url,
        'url' => $url,
        'headline' => $title,
        'description' => $description,
        'inLanguage' => 'fa-IR',
        'datePublished' => $post['date'] ?? null,
        'dateModified' => ($post['modified'] ?? '') ?: ($post['date'] ?? null),
        'author' => $author['schema'],
        'publisher' => mototec_organization($config),
        'isPartOf' => ['@id' => mototec_url($config, '/#website')],
        'articleSection' => $primary ? mototec_text($primary['name']) : null,
    ];
    if ($image !== '') {
        $article['image'] = [$image];
    }

    $related = array_slice(array_values(array_filter($posts, static function ($item) use ($post) {
        return (int) $item['id'] !== (int) $post['id'];
    })), 0, 4);

    $body = mototec_crumbs_html($crumbs)
        . '<article><h1>' . mototec_e($title) . '</h1>'
        . '<p>' . ($author['name'] !== '' ? mototec_e($author['name']) . ' · ' : '')
        . '<time datetime="' . mototec_e((string) ($post['date'] ?? '')) . '">' . mototec_e(mototec_date((string) ($post['date'] ?? ''))) . '</time></p>'
        . ($image !== '' ? '<img src="' . mototec_e($image) . '" alt="' . mototec_e($imageAlt) . '">' : '')
        . mototec_rich_text((string) ($post['content'] ?? ''))
        . '</article>'
        . mototec_links_html('نوشته‌های دیگر', array_map(static function ($item) use ($config) {
            return [mototec_text($item['title']), mototec_url($config, '/blog/' . mototec_slug_path($item['slug']) . '/')];
        }, $related));

    mototec_send(mototec_render($config, 'blog/_/index.html', [
        'title' => $title,
        'description' => $description,
        'canonical' => $url,
        'image' => $image,
        'imageAlt' => $imageAlt,
        'type' => 'article',
        'extraMeta' => array_filter([
            'article:published_time' => $post['date'] ?? '',
            'article:modified_time' => $post['modified'] ?? '',
            'article:section' => $primary ? mototec_text($primary['name']) : '',
        ]),
        'jsonLd' => [$article, mototec_breadcrumb_schema($crumbs)],
        'body' => $body,
    ]));
}

function mototec_product(array $config, string $slug): void
{
    $products = mototec_api_all($config, 'products');
    if ($products === null) {
        mototec_unavailable($config, 'product/_/index.html');
    }
    $product = mototec_find($products, $slug);
    if ($product === null) {
        mototec_not_found($config, 'product/_/index.html');
    }

    $categories = mototec_api_list($config, 'product-categories') ?? [];
    $url = mototec_url($config, '/product/' . mototec_slug_path($product['slug']) . '/');
    $name = mototec_text($product['name'] ?? '');
    $short = mototec_text($product['short_description'] ?? '');
    $description = mototec_description($short !== '' ? $short : (string) ($product['description'] ?? ''));
    $images = [];
    foreach (($product['images'] ?? []) as $item) {
        $src = mototec_image_url($config, $item['src'] ?? '');
        if ($src !== '') {
            $images[] = ['src' => $src, 'alt' => mototec_text($item['alt'] ?? '') ?: $name];
        }
    }
    $image = $images[0]['src'] ?? '';
    $price = mototec_price($product['price'] ?? null);
    $brand = mototec_text($product['brand'] ?? '');
    $sku = mototec_text($product['sku'] ?? '');
    $inStock = ($product['stock_status'] ?? '') !== 'outofstock';
    $primary = null;
    foreach (array_reverse($product['categories'] ?? []) as $term) {
        if (!empty($term['slug'])) {
            $primary = $term;
            break;
        }
    }

    $crumbs = [['خانه', mototec_url($config, '/')], ['فروشگاه', mototec_url($config, '/shop/')]];
    if ($primary) {
        foreach (mototec_trail($categories, (string) $primary['slug']) as $term) {
            $crumbs[] = [mototec_text($term['name']), mototec_url($config, '/shop/' . mototec_slug_path($term['slug']) . '/')];
        }
    }
    $crumbs[] = [$name, $url];

    $schema = [
        '@type' => 'Product',
        '@id' => $url . '#product',
        'url' => $url,
        'name' => $name,
        'description' => $description,
        'image' => array_column($images, 'src'),
        'sku' => $sku !== '' ? $sku : null,
        'mpn' => mototec_text($product['model'] ?? '') ?: null,
        'brand' => $brand !== '' ? ['@type' => 'Brand', 'name' => $brand] : null,
        'category' => implode(' / ', array_map(static function ($term) {
            return mototec_text($term['name']);
        }, $product['categories'] ?? [])) ?: null,
    ];
    if ($price !== null) {
        $schema['offers'] = [
            '@type' => 'Offer',
            'url' => $url,
            'priceCurrency' => 'IRR',
            'price' => mototec_price_in_rial($config, $price),
            'availability' => $inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            'itemCondition' => 'https://schema.org/NewCondition',
            'seller' => mototec_organization($config),
        ];
    }
    $schemas = [$schema, mototec_breadcrumb_schema($crumbs)];

    $faqs = [];
    foreach (($product['faqs'] ?? []) as $faq) {
        $q = mototec_text($faq['question'] ?? '');
        $a = mototec_text($faq['answer'] ?? '');
        if ($q !== '' && $a !== '') {
            $faqs[] = [$q, $a];
        }
    }
    if ($faqs) {
        $schemas[] = [
            '@type' => 'FAQPage',
            'mainEntity' => array_map(static function ($faq) {
                return ['@type' => 'Question', 'name' => $faq[0], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $faq[1]]];
            }, $faqs),
        ];
    }

    $body = mototec_crumbs_html($crumbs) . '<article><h1>' . mototec_e($name) . '</h1>';
    if ($brand !== '') {
        $body .= '<p>برند: ' . mototec_e($brand) . '</p>';
    }
    if ($price !== null) {
        $body .= '<p>قیمت: ' . mototec_e(number_format($price)) . ' ' . mototec_e((string) $config['currency']) . '</p>';
    }
    $body .= '<p>' . ($inStock ? 'موجود' : 'ناموجود') . '</p>';
    foreach ($images as $item) {
        $body .= '<img src="' . mototec_e($item['src']) . '" alt="' . mototec_e($item['alt']) . '">';
    }
    if ($short !== '') {
        $body .= '<p>' . mototec_e($short) . '</p>';
    }
    $body .= mototec_rich_text((string) ($product['description'] ?? ''));
    $features = array_filter(array_map('mototec_text', (array) ($product['features'] ?? [])));
    if ($features) {
        $body .= '<h2>ویژگی‌ها</h2><ul><li>' . implode('</li><li>', array_map('mototec_e', $features)) . '</li></ul>';
    }
    $specs = [];
    foreach (($product['specs'] ?? []) as $spec) {
        $label = mototec_text($spec['label'] ?? '');
        $value = mototec_text($spec['value'] ?? '');
        if ($label !== '' && $value !== '') {
            $specs[] = '<tr><th>' . mototec_e($label) . '</th><td>' . mototec_e($value) . '</td></tr>';
        }
    }
    if ($specs) {
        $body .= '<h2>مشخصات فنی</h2><table>' . implode('', $specs) . '</table>';
    }
    $box = array_filter(array_map('mototec_text', (array) ($product['box_contents'] ?? [])));
    if ($box) {
        $body .= '<h2>اقلام داخل جعبه</h2><ul><li>' . implode('</li><li>', array_map('mototec_e', $box)) . '</li></ul>';
    }
    if ($faqs) {
        $body .= '<h2>سوال‌های رایج</h2>';
        foreach ($faqs as $faq) {
            $body .= '<h3>' . mototec_e($faq[0]) . '</h3><p>' . mototec_e($faq[1]) . '</p>';
        }
    }
    $body .= '</article>';

    mototec_send(mototec_render($config, 'product/_/index.html', [
        'title' => $name,
        'docTitle' => mototec_buy_title($name),
        'description' => $description,
        'canonical' => $url,
        'image' => $image,
        'imageAlt' => $images[0]['alt'] ?? $name,
        'type' => 'product',
        'extraMeta' => $price !== null ? [
            'product:price:amount' => (string) mototec_price_in_rial($config, $price),
            'product:price:currency' => 'IRR',
        ] : [],
        'jsonLd' => $schemas,
        'body' => $body,
    ]));
}

function mototec_blog_category(array $config, string $slug): void
{
    $categories = mototec_api_list($config, 'post-categories');
    $posts = mototec_api_all($config, 'posts');
    if ($categories === null || $posts === null) {
        mototec_unavailable($config, 'blog/category/_/index.html');
    }
    $category = mototec_find($categories, $slug);
    if ($category === null) {
        mototec_not_found($config, 'blog/category/_/index.html');
    }

    $name = mototec_text($category['name']);
    $url = mototec_url($config, '/blog/category/' . mototec_slug_path($category['slug']) . '/');
    $slugs = mototec_descendant_slugs($categories, (int) $category['id']);
    $items = array_values(array_filter($posts, static function ($post) use ($slugs) {
        foreach (($post['categories'] ?? []) as $term) {
            if (in_array(rawurldecode((string) $term['slug']), $slugs, true)) {
                return true;
            }
        }
        return false;
    }));
    $about = mototec_text($category['description'] ?? '');
    $description = mototec_description($about !== '' ? $about : 'نوشته‌های بلاگ موتوتک در موضوع ' . $name . '.');
    $crumbs = [['خانه', mototec_url($config, '/')], ['بلاگ', mototec_url($config, '/blog/')]];
    foreach (mototec_trail($categories, (string) $category['slug']) as $term) {
        $crumbs[] = [mototec_text($term['name']), mototec_url($config, '/blog/category/' . mototec_slug_path($term['slug']) . '/')];
    }

    $body = mototec_crumbs_html($crumbs) . '<h1>' . mototec_e($name) . '</h1>'
        . ($about !== '' ? '<p>' . mototec_e($about) . '</p>' : '')
        . mototec_post_list_html($config, $items);

    mototec_send(mototec_render($config, 'blog/category/_/index.html', [
        'title' => $name,
        'docTitle' => 'مقاله‌های ' . $name,
        'description' => $description,
        'canonical' => $url,
        'image' => mototec_image_url($config, $items[0]['image']['src'] ?? ''),
        'imageAlt' => $name,
        'type' => 'website',
        'jsonLd' => [mototec_collection_schema($url, $name, $description), mototec_breadcrumb_schema($crumbs)],
        'body' => $body,
        'noindex' => !$items,
    ]));
}

function mototec_shop_category(array $config, string $slug): void
{
    $categories = mototec_api_list($config, 'product-categories');
    $products = mototec_api_all($config, 'products');
    if ($categories === null || $products === null) {
        mototec_unavailable($config, 'shop/_/index.html');
    }
    $category = mototec_find($categories, $slug);
    if ($category === null) {
        mototec_not_found($config, 'shop/_/index.html');
    }

    $name = mototec_text($category['name']);
    $url = mototec_url($config, '/shop/' . mototec_slug_path($category['slug']) . '/');
    $slugs = mototec_descendant_slugs($categories, (int) $category['id']);
    $items = array_values(array_filter($products, static function ($product) use ($slugs) {
        foreach (($product['categories'] ?? []) as $term) {
            if (in_array(rawurldecode((string) $term['slug']), $slugs, true)) {
                return true;
            }
        }
        return false;
    }));
    $about = mototec_text($category['description'] ?? '');
    $description = mototec_description($about !== '' ? $about : mototec_buy_title($name) . ' با قیمت روز، مشاوره پیش از خرید و ارسال به سراسر ایران از فروشگاه ' . $config['siteName'] . '.');
    $crumbs = [['خانه', mototec_url($config, '/')], ['فروشگاه', mototec_url($config, '/shop/')]];
    foreach (mototec_trail($categories, (string) $category['slug']) as $term) {
        $crumbs[] = [mototec_text($term['name']), mototec_url($config, '/shop/' . mototec_slug_path($term['slug']) . '/')];
    }

    $body = mototec_crumbs_html($crumbs) . '<h1>' . mototec_e($name) . '</h1>'
        . ($about !== '' ? '<p>' . mototec_e($about) . '</p>' : '')
        . mototec_product_list_html($config, $items);

    mototec_send(mototec_render($config, 'shop/_/index.html', [
        'title' => $name,
        'docTitle' => mototec_buy_title($name),
        'description' => $description,
        'canonical' => $url,
        'image' => mototec_image_url($config, $items[0]['images'][0]['src'] ?? ''),
        'imageAlt' => $name,
        'type' => 'website',
        'jsonLd' => [mototec_collection_schema($url, $name, $description), mototec_breadcrumb_schema($crumbs)],
        'body' => $body,
        'noindex' => !$items,
    ]));
}

/** /blog/ keeps its own head tags; this only adds crawlable links to every post. */
function mototec_blog_index(array $config): void
{
    $html = mototec_shell('blog/index.html');
    $posts = mototec_api_all($config, 'posts');
    if ($posts) {
        $html = mototec_inject_body($html, '<h1>بلاگ موتوتک</h1>' . mototec_post_list_html($config, $posts));
    }
    mototec_send($html);
}

/** /shop/ keeps its own head tags; this only adds crawlable links to every product and category. */
function mototec_shop_index(array $config): void
{
    $html = mototec_shell('shop/index.html');
    $products = mototec_api_all($config, 'products');
    $categories = mototec_api_list($config, 'product-categories') ?? [];
    if ($products) {
        $links = [];
        foreach ($categories as $term) {
            if ((int) ($term['count'] ?? 0) > 0) {
                $links[] = [mototec_text($term['name']), mototec_url($config, '/shop/' . mototec_slug_path($term['slug']) . '/')];
            }
        }
        $html = mototec_inject_body($html, '<h1>فروشگاه موتوتک</h1>'
            . mototec_links_html('دسته‌ها', $links)
            . mototec_product_list_html($config, $products));
    }
    mototec_send($html);
}

function mototec_sitemap(array $config): void
{
    $products = mototec_api_all($config, 'products') ?? [];
    $posts = mototec_api_all($config, 'posts') ?? [];
    $latest = static function (array $items): string {
        $max = 0;
        foreach ($items as $item) {
            $time = strtotime((string) (($item['modified'] ?? '') ?: ($item['date'] ?? '')));
            $max = $time !== false ? max($max, $time) : $max;
        }
        return $max > 0 ? gmdate('c', $max) : '';
    };

    $urls = [];
    $static = [
        '/' => ['1.0', $latest(array_merge($products, $posts))],
        '/shop/' => ['0.9', $latest($products)],
        '/blog/' => ['0.7', $latest($posts)],
        '/about/' => ['0.4', ''],
        '/contact/' => ['0.5', ''],
    ];
    foreach ($static as $path => [$priority, $lastmod]) {
        $urls[] = ['loc' => mototec_url($config, $path), 'lastmod' => $lastmod, 'priority' => $priority, 'images' => []];
    }
    foreach ($products as $item) {
        $images = [];
        foreach (($item['images'] ?? []) as $image) {
            $src = mototec_image_url($config, (string) ($image['src'] ?? ''));
            if ($src !== '') {
                $images[] = $src;
            }
        }
        $urls[] = ['loc' => mototec_url($config, '/product/' . mototec_slug_path($item['slug']) . '/'), 'lastmod' => (string) ($item['modified'] ?? ''), 'priority' => '0.8', 'images' => $images];
    }
    foreach (mototec_api_list($config, 'product-categories') ?? [] as $term) {
        if ((int) ($term['count'] ?? 0) > 0) {
            $urls[] = ['loc' => mototec_url($config, '/shop/' . mototec_slug_path($term['slug']) . '/'), 'lastmod' => '', 'priority' => '0.7', 'images' => []];
        }
    }
    foreach ($posts as $item) {
        $image = mototec_image_url($config, (string) ($item['image']['src'] ?? ''));
        $urls[] = ['loc' => mototec_url($config, '/blog/' . mototec_slug_path($item['slug']) . '/'), 'lastmod' => (string) (($item['modified'] ?? '') ?: ($item['date'] ?? '')), 'priority' => '0.6', 'images' => $image !== '' ? [$image] : []];
    }
    foreach (mototec_api_list($config, 'post-categories') ?? [] as $term) {
        if ((int) ($term['count'] ?? 0) > 0) {
            $urls[] = ['loc' => mototec_url($config, '/blog/category/' . mototec_slug_path($term['slug']) . '/'), 'lastmod' => '', 'priority' => '0.5', 'images' => []];
        }
    }

    $xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n"
        . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' . "\n";
    foreach ($urls as $url) {
        $xml .= '<url><loc>' . mototec_xml($url['loc']) . '</loc>';
        if ($url['lastmod'] !== '' && strtotime($url['lastmod']) !== false) {
            $xml .= '<lastmod>' . gmdate('c', (int) strtotime($url['lastmod'])) . '</lastmod>';
        }
        $xml .= '<priority>' . $url['priority'] . '</priority>';
        foreach (array_slice(array_unique($url['images']), 0, 1000) as $image) {
            $xml .= '<image:image><image:loc>' . mototec_xml($image) . '</image:loc></image:image>';
        }
        $xml .= '</url>' . "\n";
    }
    $xml .= '</urlset>' . "\n";

    header('Content-Type: application/xml; charset=utf-8');
    header('Cache-Control: public, max-age=600');
    mototec_output($xml);
}

/** RSS 2.0 feed of the newest blog posts, with addresses on the store's domain. */
function mototec_feed(array $config): void
{
    $posts = mototec_api_all($config, 'posts') ?? [];
    usort($posts, static function ($a, $b) {
        return strtotime((string) ($b['date'] ?? '')) <=> strtotime((string) ($a['date'] ?? ''));
    });
    $posts = array_slice($posts, 0, 30);
    $home = mototec_url($config, '/');
    $self = mototec_url($config, '/feed.xml');
    $updated = isset($posts[0]['date']) && strtotime((string) $posts[0]['date']) !== false
        ? gmdate(DATE_RSS, (int) strtotime((string) (($posts[0]['modified'] ?? '') ?: $posts[0]['date'])))
        : gmdate(DATE_RSS);

    $xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n"
        . '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>'
        . '<title>' . mototec_xml('بلاگ ' . $config['siteName']) . '</title>'
        . '<link>' . mototec_xml(mototec_url($config, '/blog/')) . '</link>'
        . '<atom:link href="' . mototec_xml($self) . '" rel="self" type="application/rss+xml"/>'
        . '<description>' . mototec_xml('نوشته‌های تازه بلاگ ' . $config['siteName']) . '</description>'
        . '<language>fa-IR</language>'
        . '<lastBuildDate>' . $updated . '</lastBuildDate>'
        . '<image><url>' . mototec_xml(mototec_url($config, (string) $config['logo'])) . '</url><title>' . mototec_xml('بلاگ ' . $config['siteName']) . '</title><link>' . mototec_xml($home) . '</link></image>';
    foreach ($posts as $post) {
        $link = mototec_url($config, '/blog/' . mototec_slug_path((string) $post['slug']) . '/');
        $excerpt = mototec_text($post['excerpt'] ?? '');
        $time = strtotime((string) ($post['date'] ?? ''));
        $xml .= '<item><title>' . mototec_xml(mototec_text($post['title'] ?? '')) . '</title>'
            . '<link>' . mototec_xml($link) . '</link>'
            . '<guid isPermaLink="true">' . mototec_xml($link) . '</guid>'
            . ($time !== false ? '<pubDate>' . gmdate(DATE_RSS, $time) . '</pubDate>' : '')
            . '<description>' . mototec_xml(mototec_description($excerpt !== '' ? $excerpt : (string) ($post['content'] ?? ''), 300)) . '</description>';
        foreach (($post['categories'] ?? []) as $term) {
            $xml .= '<category>' . mototec_xml(mototec_text($term['name'] ?? '')) . '</category>';
        }
        $xml .= '</item>';
    }
    $xml .= '</channel></rss>' . "\n";

    header('Content-Type: application/rss+xml; charset=utf-8');
    header('Cache-Control: public, max-age=600');
    mototec_output($xml);
}

/**
 * /llms.txt (llmstxt.org): a short Markdown map of the store for AI assistants and answer
 * engines: what the store is, how to reach it, and a link with a one-line summary for every
 * category, product and post.
 */
function mototec_llms(array $config): void
{
    $line = static function (string $text): string {
        return trim((string) preg_replace('/\s+/u', ' ', str_replace(['[', ']'], ['(', ')'], $text)));
    };
    $item = static function (string $name, string $url, string $note = '') use ($line): string {
        return '- [' . $line($name) . '](' . $url . ')' . ($note !== '' ? ': ' . $line($note) : '') . "\n";
    };

    $out = '# ' . $config['siteName'] . ($config['siteNameEn'] !== '' ? ' (' . $config['siteNameEn'] . ')' : '') . "\n\n";
    if ($config['description'] !== '') {
        $out .= '> ' . $line($config['description']) . "\n\n";
    }
    $out .= 'فروشگاه آنلاین ' . $config['siteName'] . ' در ایران. زبان سایت فارسی است و قیمت‌ها به ' . $config['currency'] . ' است.' . "\n";
    if ($config['phone'] !== '') {
        $out .= 'تلفن و واتس‌اپ سفارش: ' . $config['phone'] . "\n";
    }
    if ($config['instagram'] !== '') {
        $out .= 'اینستاگرام: ' . $config['instagram'] . "\n";
    }

    $out .= "\n## صفحه‌های اصلی\n\n"
        . $item('فروشگاه', mototec_url($config, '/shop/'), 'همه محصولات و دسته‌ها')
        . $item('بلاگ', mototec_url($config, '/blog/'), 'راهنمای خرید و آموزش')
        . $item('درباره ما', mototec_url($config, '/about/'))
        . $item('تماس', mototec_url($config, '/contact/'), 'سفارش و مشاوره خرید');

    $categories = array_filter(mototec_api_list($config, 'product-categories') ?? [], static function ($term) {
        return (int) ($term['count'] ?? 0) > 0;
    });
    if ($categories) {
        $out .= "\n## دسته‌های محصول\n\n";
        foreach ($categories as $term) {
            $out .= $item(mototec_text($term['name']), mototec_url($config, '/shop/' . mototec_slug_path($term['slug']) . '/'), mototec_description(mototec_text($term['description'] ?? ''), 140));
        }
    }

    $products = mototec_api_all($config, 'products') ?? [];
    if ($products) {
        $out .= "\n## محصولات\n\n";
        foreach ($products as $product) {
            $price = mototec_price($product['price'] ?? null);
            $note = mototec_description(mototec_text(($product['short_description'] ?? '') ?: ($product['description'] ?? '')), 140);
            if ($price !== null) {
                $note = 'قیمت ' . number_format($price) . ' ' . $config['currency'] . (($product['stock_status'] ?? '') === 'outofstock' ? '، ناموجود' : '') . ($note !== '' ? '. ' . $note : '');
            }
            $out .= $item(mototec_text($product['name'] ?? ''), mototec_url($config, '/product/' . mototec_slug_path($product['slug']) . '/'), $note);
        }
    }

    $posts = mototec_api_all($config, 'posts') ?? [];
    if ($posts) {
        $out .= "\n## بلاگ\n\n";
        foreach ($posts as $post) {
            $out .= $item(mototec_text($post['title'] ?? ''), mototec_url($config, '/blog/' . mototec_slug_path($post['slug']) . '/'), mototec_description(mototec_text($post['excerpt'] ?? ''), 140));
        }
    }

    $out .= "\n## Optional\n\n"
        . $item('Sitemap', mototec_url($config, '/sitemap.xml'))
        . $item('RSS', mototec_url($config, '/feed.xml'));

    header('Content-Type: text/plain; charset=utf-8');
    header('Cache-Control: public, max-age=600');
    mototec_output($out);
}

/* --------------------------------------------------------------- responses */

function mototec_not_found(array $config, string $shell): void
{
    http_response_code(404);
    mototec_send(mototec_render($config, $shell, [
        'title' => 'پیدا نشد',
        'description' => '',
        'canonical' => '',
        'image' => '',
        'imageAlt' => '',
        'type' => 'website',
        'jsonLd' => [],
        'body' => '',
        'noindex' => true,
    ]));
}

function mototec_not_found_page(array $config): void
{
    http_response_code(404);
    $file = __DIR__ . '/404.html';
    mototec_send(is_readable($file) ? (string) file_get_contents($file) : 'Not found');
}

/** WordPress did not answer and nothing is cached: ask crawlers to come back instead of indexing an empty page. */
function mototec_unavailable(array $config, string $shell): void
{
    http_response_code(503);
    header('Retry-After: 300');
    mototec_send(mototec_shell($shell));
}

function mototec_redirect(string $location): void
{
    header('Location: ' . $location, true, 301);
    exit;
}

function mototec_send(string $html): void
{
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: public, max-age=0, must-revalidate');
    mototec_output($html);
    exit;
}

/* ------------------------------------------------------------------ render */

function mototec_shell(string $file): string
{
    $path = __DIR__ . '/' . $file;
    $html = is_readable($path) ? file_get_contents($path) : false;
    if ($html === false) {
        http_response_code(500);
        echo 'Missing ' . htmlspecialchars($file);
        exit;
    }
    return $html;
}

function mototec_render(array $config, string $shell, array $page): string
{
    $html = mototec_shell($shell);

    // Drop whatever the shell carries; the tags below replace them.
    $html = preg_replace(
        [
            '#<meta\s+name="description"[^>]*>#i',
            '#<link\s+rel="canonical"[^>]*>#i',
            '#<meta\s+property="og:[^"]*"[^>]*>#i',
            '#<meta\s+name="twitter:[^"]*"[^>]*>#i',
        ],
        '',
        $html
    );

    // Google's title can differ from the share-card title (e.g. "خرید ..." for products).
    $title = ($page['docTitle'] ?? $page['title']) . ' | ' . $config['siteName'];
    $html = preg_replace('#<title>.*?</title>#s', '<title>' . mototec_e($title) . '</title>', $html, 1, $replaced);
    $head = $replaced ? '' : '<title>' . mototec_e($title) . '</title>';

    if (!empty($page['noindex'])) {
        // Replace the shell's "index, follow" rather than sending two robots tags.
        $html = (string) preg_replace('#<meta\s+name="robots"[^>]*>#i', '', $html);
        $head .= '<meta name="robots" content="noindex, follow">';
    }
    if ($page['description'] !== '') {
        $head .= '<meta name="description" content="' . mototec_e($page['description']) . '">';
    }
    if ($page['canonical'] !== '') {
        $image = $page['image'] !== '' ? $page['image'] : mototec_url($config, (string) $config['defaultImage']);
        $head .= '<link rel="canonical" href="' . mototec_e($page['canonical']) . '">';
        $meta = [
            'og:type' => $page['type'],
            'og:site_name' => $config['siteName'],
            'og:locale' => 'fa_IR',
            'og:title' => $page['title'],
            'og:description' => $page['description'],
            'og:url' => $page['canonical'],
            'og:image' => $image,
            'og:image:alt' => $page['imageAlt'],
        ] + ($page['extraMeta'] ?? []);
        foreach ($meta as $property => $content) {
            if ($content !== '') {
                $head .= '<meta property="' . mototec_e($property) . '" content="' . mototec_e((string) $content) . '">';
            }
        }
        foreach (['card' => 'summary_large_image', 'title' => $page['title'], 'description' => $page['description'], 'image' => $image] as $name => $content) {
            $head .= '<meta name="twitter:' . $name . '" content="' . mototec_e((string) $content) . '">';
        }
    }
    if ($page['jsonLd']) {
        $graph = ['@context' => 'https://schema.org', '@graph' => array_map('mototec_compact', $page['jsonLd'])];
        $json = json_encode($graph, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP);
        $head .= '<script type="application/ld+json">' . $json . '</script>';
    }

    $html = preg_replace('#</head>#i', $head . '</head>', $html, 1);
    return $page['body'] !== '' ? mototec_inject_body($html, $page['body']) : $html;
}

/**
 * Puts readable content at the top of <body> for crawlers and link previews that do not run
 * JavaScript. The script right after it removes it before the app starts, so visitors see
 * only the app and React finds the body exactly as the build wrote it.
 */
function mototec_inject_body(string $html, string $content): string
{
    $block = '<div id="seo-prerender" dir="rtl" lang="fa">' . $content . '</div>'
        . '<script>document.getElementById("seo-prerender").remove()</script>';
    return (string) preg_replace('#<body[^>]*>#i', '$0' . str_replace(['\\', '$'], ['\\\\', '\\$'], $block), $html, 1);
}

function mototec_crumbs_html(array $crumbs): string
{
    $links = [];
    foreach ($crumbs as $crumb) {
        $links[] = '<a href="' . mototec_e($crumb[1]) . '">' . mototec_e($crumb[0]) . '</a>';
    }
    return '<nav aria-label="مسیر">' . implode(' › ', $links) . '</nav>';
}

function mototec_links_html(string $heading, array $links): string
{
    if (!$links) {
        return '';
    }
    $items = '';
    foreach ($links as $link) {
        $items .= '<li><a href="' . mototec_e($link[1]) . '">' . mototec_e($link[0]) . '</a></li>';
    }
    return '<h2>' . mototec_e($heading) . '</h2><ul>' . $items . '</ul>';
}

function mototec_post_list_html(array $config, array $posts): string
{
    $items = '';
    foreach ($posts as $post) {
        $items .= '<li><a href="' . mototec_e(mototec_url($config, '/blog/' . mototec_slug_path($post['slug']) . '/')) . '">'
            . mototec_e(mototec_text($post['title'])) . '</a><p>' . mototec_e(mototec_description(mototec_text($post['excerpt'] ?? ''))) . '</p></li>';
    }
    return $items !== '' ? '<ul>' . $items . '</ul>' : '';
}

function mototec_product_list_html(array $config, array $products): string
{
    $items = '';
    foreach ($products as $product) {
        $price = mototec_price($product['price'] ?? null);
        $items .= '<li><a href="' . mototec_e(mototec_url($config, '/product/' . mototec_slug_path($product['slug']) . '/')) . '">'
            . mototec_e(mototec_text($product['name'])) . '</a>'
            . ($price !== null ? ' — ' . mototec_e(number_format($price)) . ' ' . mototec_e((string) $config['currency']) : '') . '</li>';
    }
    return $items !== '' ? '<ul>' . $items . '</ul>' : '';
}

/** Content written in WordPress, without scripts, embeds or event attributes. */
function mototec_rich_text(string $html): string
{
    $html = preg_replace('#<(script|style|iframe|object|embed|form|noscript)\b[^>]*>.*?</\1>#is', '', $html);
    $html = strip_tags((string) $html, '<p><br><strong><b><em><i><ul><ol><li><h2><h3><h4><a><blockquote><span><table><thead><tbody><tr><th><td><img><figure><figcaption>');
    $html = preg_replace('#\s(on\w+|style|class|id)\s*=\s*("[^"]*"|\'[^\']*\'|[^\s>]+)#i', '', $html);
    $html = preg_replace('#(href|src)\s*=\s*(["\'])\s*(javascript|data|vbscript):[^"\']*\2#i', '$1="#"', (string) $html);
    return (string) $html;
}

/* ------------------------------------------------------------------ schema */

/** The same @id as the OnlineStore in the site layout's JSON-LD: one store entity for the whole site. */
function mototec_organization(array $config): array
{
    return [
        '@type' => 'OnlineStore',
        '@id' => mototec_url($config, '/#organization'),
        'name' => $config['siteName'],
        'url' => mototec_url($config, '/'),
        'logo' => ['@type' => 'ImageObject', 'url' => mototec_url($config, (string) $config['logo'])],
    ];
}

/** WordPress shows the login name ("admin") when no display name is set; credit the store instead. */
function mototec_author(array $config, string $name): array
{
    $name = trim($name);
    if ($name === '' || preg_match('/^(admin|administrator|wordpress|wp-?admin)$/i', $name)) {
        return ['name' => '', 'schema' => mototec_organization($config)];
    }
    return ['name' => $name, 'schema' => ['@type' => 'Person', 'name' => $name]];
}

function mototec_breadcrumb_schema(array $crumbs): array
{
    $items = [];
    foreach ($crumbs as $index => $crumb) {
        $items[] = ['@type' => 'ListItem', 'position' => $index + 1, 'name' => $crumb[0], 'item' => $crumb[1]];
    }
    return ['@type' => 'BreadcrumbList', 'itemListElement' => $items];
}

function mototec_collection_schema(string $url, string $name, string $description): array
{
    return ['@type' => 'CollectionPage', '@id' => $url, 'url' => $url, 'name' => $name, 'description' => $description, 'inLanguage' => 'fa-IR'];
}

/** Removes empty values so JSON-LD has no null fields. */
function mototec_compact($value)
{
    if (!is_array($value)) {
        return $value;
    }
    $out = [];
    foreach ($value as $key => $item) {
        $item = mototec_compact($item);
        if ($item === null || $item === '' || $item === []) {
            continue;
        }
        $out[$key] = $item;
    }
    return $out;
}

/* --------------------------------------------------------------------- api */

function mototec_config(): array
{
    $defaults = [
        'siteUrl' => 'https://mototec.ir',
        'siteName' => 'موتوتک',
        'siteNameEn' => 'MotoTec',
        'description' => '',
        'phone' => '',
        'instagram' => '',
        'apiOrigin' => 'https://admin.mototec.ir',
        'currency' => 'تومان',
        'logo' => '/icon.png',
        'defaultImage' => '/images/night-ride.jpg',
    ];
    $file = __DIR__ . '/seo-config.json';
    $data = is_readable($file) ? json_decode((string) file_get_contents($file), true) : null;
    $config = is_array($data) ? array_merge($defaults, array_filter($data, 'is_string')) : $defaults;
    $config['siteUrl'] = rtrim($config['siteUrl'], '/');
    $config['apiOrigin'] = rtrim($config['apiOrigin'], '/');
    return $config;
}

/** Every page of a paged route (products, posts). */
function mototec_api_all(array $config, string $route): ?array
{
    $items = [];
    for ($page = 1; $page <= 20; $page++) {
        $data = mototec_api_get($config, $route, ['per_page' => '100', 'page' => (string) $page]);
        if ($data === null) {
            return $page === 1 ? null : $items;
        }
        $items = array_merge($items, $data);
        if (count($data) < 100) {
            break;
        }
    }
    return $items;
}

function mototec_api_list(array $config, string $route): ?array
{
    return mototec_api_get($config, $route, []);
}

/**
 * Reads the Mototec API. Answers are kept on disk: a fresh copy is used as is, an older copy
 * is sent right away and refreshed after the page has gone out, so visitors and crawlers do
 * not wait for WordPress. Only the very first request for a route waits. If WordPress is down,
 * the last good answer keeps being used. The plugin only answers the store's origin.
 */
function mototec_api_get(array $config, string $route, array $query): ?array
{
    $url = $config['apiOrigin'] . '/index.php?' . http_build_query(['rest_route' => '/mototec/v1/' . $route] + $query);
    $cache = mototec_cache_dir() . '/' . md5($url) . '.json';
    $cached = is_readable($cache) ? json_decode((string) file_get_contents($cache), true) : null;

    if (is_array($cached)) {
        if (filemtime($cache) <= time() - MOTOTEC_CACHE_TTL) {
            mototec_refresh_later($url, $cache, $config);
        }
        return $cached;
    }

    return mototec_fetch($url, $cache, $config);
}

function mototec_fetch(string $url, string $cache, array $config): ?array
{
    $headers = ['Accept: application/json', 'Origin: ' . $config['siteUrl'], 'User-Agent: MototecSEO/1.0'];
    $body = false;
    $status = 0;
    if (function_exists('curl_init')) {
        $curl = curl_init($url);
        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_TIMEOUT => 15,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_FOLLOWLOCATION => true,
        ]);
        $body = curl_exec($curl);
        $status = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
        curl_close($curl);
    } else {
        $context = stream_context_create(['http' => ['header' => implode("\r\n", $headers), 'timeout' => 15, 'ignore_errors' => true]]);
        $body = @file_get_contents($url, false, $context);
        if (isset($http_response_header[0]) && preg_match('#\s(\d{3})\s#', $http_response_header[0], $match)) {
            $status = (int) $match[1];
        }
    }

    $data = ($status === 200 && is_string($body)) ? json_decode($body, true) : null;
    if (is_array($data) && array_is_list_compat($data)) {
        @file_put_contents($cache, $body, LOCK_EX);
        return $data;
    }
    if (is_file($cache)) {
        @touch($cache); // Keep the old copy, and do not retry on every request while WordPress is down.
    }
    return null;
}

/** Queues a cache refresh to run once the response has been sent (see mototec_output). */
function mototec_refresh_later(string $url, string $cache, array $config): void
{
    $GLOBALS['mototec_refresh'][$url] = [$cache, $config];
}

/** Sends the response to the visitor, then refreshes any old cache entries. */
function mototec_output(string $body): void
{
    $queue = $GLOBALS['mototec_refresh'] ?? [];
    if (!$queue) {
        echo $body;
        return;
    }
    // A complete, closed response lets the visitor go before the refresh below runs.
    ignore_user_abort(true);
    header('Content-Length: ' . strlen($body));
    header('Connection: close');
    echo $body;
    if (function_exists('fastcgi_finish_request')) {
        fastcgi_finish_request();
    } elseif (function_exists('litespeed_finish_request')) {
        litespeed_finish_request();
    } else {
        while (ob_get_level() > 0) {
            ob_end_flush();
        }
        flush();
    }
    foreach ($queue as $url => [$cache, $config]) {
        mototec_fetch($url, $cache, $config);
    }
}

function array_is_list_compat(array $value): bool
{
    return $value === [] || array_keys($value) === range(0, count($value) - 1);
}

function mototec_cache_dir(): string
{
    static $dir = null;
    if ($dir !== null) {
        return $dir;
    }
    foreach ([sys_get_temp_dir() . '/mototec-seo-' . md5(__DIR__), __DIR__ . '/.seo-cache'] as $candidate) {
        if ((is_dir($candidate) || @mkdir($candidate, 0700, true)) && is_writable($candidate)) {
            return $dir = $candidate;
        }
    }
    return $dir = sys_get_temp_dir();
}

/* ----------------------------------------------------------------- helpers */

function mototec_request_path(): string
{
    $path = (string) parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH);
    $path = rawurldecode($path);
    return $path === '' ? '/' : $path;
}

function mototec_encode_path(string $path): string
{
    return implode('/', array_map('rawurlencode', explode('/', $path)));
}

/** Finds an item by slug. WordPress keeps non-Latin slugs percent-encoded, so compare decoded. */
function mototec_find(array $items, string $slug): ?array
{
    foreach ($items as $item) {
        if (isset($item['slug']) && rawurldecode((string) $item['slug']) === $slug) {
            return $item;
        }
    }
    return null;
}

function mototec_slug_path(string $slug): string
{
    return rawurlencode(rawurldecode($slug));
}

function mototec_url(array $config, string $path): string
{
    return $config['siteUrl'] . $path;
}

function mototec_image_url(array $config, string $src): string
{
    if ($src === '') {
        return '';
    }
    if (preg_match('#^https?://#i', $src)) {
        return $src;
    }
    return mototec_url($config, '/' . ltrim($src, '/'));
}

/** Ancestors of a term, root first, ending with the term itself. */
function mototec_trail(array $terms, string $slug): array
{
    $byId = [];
    foreach ($terms as $term) {
        $byId[(int) $term['id']] = $term;
    }
    $current = mototec_find($terms, rawurldecode($slug));
    $trail = [];
    $guard = 0;
    while ($current !== null && $guard++ < 10) {
        array_unshift($trail, $current);
        $parent = (int) ($current['parent'] ?? 0);
        $current = $parent > 0 && isset($byId[$parent]) ? $byId[$parent] : null;
    }
    return $trail;
}

/** Decoded slugs of a term and everything under it. */
function mototec_descendant_slugs(array $terms, int $id): array
{
    $slugs = [];
    $queue = [$id];
    while ($queue) {
        $current = array_shift($queue);
        foreach ($terms as $term) {
            if ((int) $term['id'] === $current) {
                $slugs[] = rawurldecode((string) $term['slug']);
            }
            if ((int) ($term['parent'] ?? 0) === $current && (int) $term['id'] !== $current) {
                $queue[] = (int) $term['id'];
            }
        }
    }
    return array_values(array_unique($slugs));
}

function mototec_text($value): string
{
    $text = html_entity_decode(strip_tags((string) $value), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    return trim((string) preg_replace('/\s+/u', ' ', $text));
}

/** Plain text cut to about 155 characters on a word boundary, for meta descriptions. */
function mototec_description(string $value, int $limit = 155): string
{
    $text = mototec_text($value);
    if (mototec_strlen($text) <= $limit) {
        return $text;
    }
    $cut = mototec_substr($text, 0, $limit);
    $space = function_exists('mb_strrpos') ? mb_strrpos($cut, ' ', 0, 'UTF-8') : strrpos($cut, ' ');
    if ($space !== false && $space > $limit * 0.6) {
        $cut = mototec_substr($cut, 0, (int) $space);
    }
    return rtrim($cut, " ،,.؛:") . '…';
}

function mototec_strlen(string $text): int
{
    return function_exists('mb_strlen') ? mb_strlen($text, 'UTF-8') : (int) preg_match_all('/./us', $text);
}

function mototec_substr(string $text, int $start, int $length): string
{
    if (function_exists('mb_substr')) {
        return mb_substr($text, $start, $length, 'UTF-8');
    }
    preg_match_all('/./us', $text, $chars);
    return implode('', array_slice($chars[0], $start, $length));
}

function mototec_price($value): ?int
{
    if ($value === null || $value === '' || !is_numeric($value)) {
        return null;
    }
    $amount = (int) round((float) $value);
    return $amount > 0 ? $amount : null;
}

/** Schema.org needs an ISO currency. Iran's is IRR (rial); one toman is ten rials. */
function mototec_price_in_rial(array $config, int $price): int
{
    return strpos((string) $config['currency'], 'تومان') !== false ? $price * 10 : $price;
}

function mototec_date(string $value): string
{
    $time = strtotime($value);
    if ($time === false) {
        return '';
    }
    if (class_exists('IntlDateFormatter')) {
        $formatter = new IntlDateFormatter('fa_IR@calendar=persian', IntlDateFormatter::LONG, IntlDateFormatter::NONE, 'Asia/Tehran', IntlDateFormatter::TRADITIONAL);
        $formatted = $formatter->format($time);
        if (is_string($formatted) && $formatted !== '') {
            return $formatted;
        }
    }
    return gmdate('Y-m-d', $time);
}

/** "خرید X" for Google titles, unless the name in WordPress already starts with it. */
function mototec_buy_title(string $name): string
{
    return preg_match('/^\s*خرید\s/u', $name) ? $name : 'خرید ' . $name;
}

function mototec_xml(string $value): string
{
    return htmlspecialchars($value, ENT_XML1 | ENT_QUOTES, 'UTF-8');
}

function mototec_e(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_HTML5, 'UTF-8');
}
