import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Insight } from '@/data/insights';

export function InsightCard({ article }: { article: Insight }) {
  const { slug, title, cover, coverAlt, description, category } = article;
  return (
    <article className="homepage-article">
      <Link to={`/blogs/${slug}`} aria-labelledby={`blog-card-${slug}`}>
        <div className="homepage-article-cover">
          <img src={cover} width={800} height={500} alt={coverAlt} loading="lazy" decoding="async" />
        </div>
        <h3 id={`blog-card-${slug}`}>{title}<ArrowUpRight size={17} aria-hidden /></h3>
        <p>{description}</p>
        <p className="homepage-article-category">{category.title}</p>
      </Link>
    </article>
  );
}
