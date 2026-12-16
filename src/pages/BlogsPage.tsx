import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { InsightCard } from '@/components/ui/InsightCard';
import { PageCta } from '@/components/ui/PageCta';
import { PageHero } from '@/components/ui/PageHero';
import { blogCategories, insights, readingMinutes } from '@/data/insights';
import { SITE_CONFIG } from '@/data/site';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function BlogsPage() {
  const { category: slug } = useParams();
  const category = blogCategories.find((item) => item.slug === slug);
  if (slug && !category) return <NotFoundPage />;

  const [featured, ...remaining] = insights;
  const articles = category ? insights.filter((article) => article.category.slug === category.slug) : remaining;

  return (
    <div className="interior-page blog-publication">
      <div className="editorial-container">
        <PageHero
          label="Blogs"
          title={category?.title ?? <>Digital marketing <em>blogs.</em></>}
          description={category?.description ?? 'Practical guides to website migrations, tracking organic enquiries, and improving campaigns before increasing ad spend.'}
        />
        <nav className="blog-categories" aria-label="Blog categories">
          <Link to="/blogs" aria-current={!category ? 'page' : undefined}>All blogs</Link>
          {blogCategories.map(({ slug, title }) => (
            <Link key={slug} to={`/blogs/category/${slug}`} aria-current={category?.slug === slug ? 'page' : undefined}>{title}</Link>
          ))}
        </nav>
        {!category && (
          <section className="blog-featured-section" aria-labelledby="blog-featured-heading">
            <h2 id="blog-featured-heading" className="sr-only">Featured guide</h2>
            <article className="blog-feature">
              <img src={featured.cover} width={800} height={500} alt={featured.coverAlt} decoding="async" />
              <div>
                <p className="editorial-label">Featured guide</p>
                <h3>{featured.title}</h3>
                <p>{featured.description}</p>
                <Link className="editorial-text-link" to={`/blogs/${featured.slug}`}>{featured.linkLabel} <ArrowUpRight aria-hidden size={17} /></Link>
              </div>
            </article>
          </section>
        )}
        <section className="blog-index-list" aria-labelledby="blog-index-heading">
          <h2 id="blog-index-heading" className={category ? 'sr-only' : 'blog-section-heading'}>
            {category ? `${category.title} articles` : <>More <em>blogs.</em></>}
          </h2>
          <div className="homepage-blog-grid blog-index-grid" data-single={articles.length === 1}>
            {articles.map((article) => <InsightCard key={article.slug} article={article} />)}
          </div>
        </section>
        <PageCta
          variant="light"
          eyebrow="Put ideas into action"
          title={<>Want help applying this to <em>your business?</em></>}
          description="Share your website and marketing goals so we can decide what to improve first."
          primary={{ label: 'Discuss a project', to: '/contact' }}
          secondary={{ label: 'Book a free audit', to: '/book-audit' }}
        />
      </div>
    </div>
  );
}

export function BlogPostPage() {
  const { slug } = useParams();
  const article = insights.find((item) => item.slug === slug);
  if (!article) return <NotFoundPage />;
  const related = insights.filter((item) => item.slug !== slug);

  return (
    <div className="portfolio-page blog-publication blog-post-page">
      <article className="editorial-container" key={article.slug}>
        <Link className="editorial-text-link blog-back" to="/blogs"><ArrowLeft size={17} aria-hidden /> All blogs</Link>
        <header className="portfolio-page-heading blog-heading">
          <Link className="blog-category-tag" to={`/blogs/category/${article.category.slug}`}>{article.category.title}</Link>
          <h1>{article.title}</h1>
          <span className="portfolio-page-rule" aria-hidden="true" />
          <p className="blog-post-description">{article.description}</p>
          <div className="blog-byline"><Link to="/about">{SITE_CONFIG.fullName}</Link><span aria-hidden>·</span><span>{readingMinutes(article)} min read</span></div>
        </header>
        <img className="blog-post-cover" src={article.cover} width={800} height={500} alt={article.coverAlt} decoding="async" />
        <div className="blog-reading-layout">
          <nav className="blog-contents" aria-label="On this page">
            <p>On this page</p>
            <ol>
              {article.sections.map(({ title }, index) => <li key={title}><Link to={`#section-${index + 1}`}>{title}</Link></li>)}
            </ol>
          </nav>
          <div className="portfolio-prose blog-prose">
            {article.sections.map(({ title, text }, index) => (
              <section key={title} id={`section-${index + 1}`} tabIndex={-1} aria-labelledby={`article-heading-${index + 1}`}>
                <h2 id={`article-heading-${index + 1}`}>{title}</h2>
                <p>{text}</p>
              </section>
            ))}
            <aside className="blog-author">
              <p className="editorial-label">Written by</p>
              <h2><Link to="/about">{SITE_CONFIG.fullName}</Link></h2>
              <p>Digital marketing strategist with a background in computing, search, and campaign planning.</p>
            </aside>
          </div>
        </div>
      </article>
      <section className="editorial-container blog-related" aria-labelledby="blog-related-heading">
        <div className="homepage-blog-heading">
          <h2 id="blog-related-heading">Keep reading.</h2>
          <Link className="editorial-text-link" to={article.relatedService.path}>{article.relatedService.label} <ArrowUpRight size={16} aria-hidden /></Link>
        </div>
        <div className="homepage-blog-grid blog-index-grid">
          {related.map((item) => <InsightCard key={item.slug} article={item} />)}
        </div>
      </section>
    </div>
  );
}
