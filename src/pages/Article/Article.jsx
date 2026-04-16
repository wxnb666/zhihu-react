import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchArticle } from "../../api/articles.js";
import "./Article.scss";

function pick(obj, snake, camel) {
  if (obj == null) return undefined;
  if (snake in obj && obj[snake] != null) return obj[snake];
  if (camel in obj) return obj[camel];
  return undefined;
}

function num(n) {
  const v = Number(n);
  return Number.isFinite(v) ? v : 0;
}

function formatArticle(raw) {
  if (!raw || typeof raw !== "object") return null;
  const author = raw.author ?? {};
  const stats = raw.stats ?? {};
  return {
    id: pick(raw, "id", "id"),
    title: pick(raw, "title", "title") ?? "",
    excerpt: pick(raw, "excerpt", "excerpt") ?? "",
    content: pick(raw, "content", "content") ?? pick(raw, "excerpt", "excerpt") ?? "",
    createdAt: pick(raw, "created_at", "createdAt"),
    authorName: author.name ?? author.nickname ?? "匿名用户",
    authorAvatar: author.avatar ?? pick(raw, "author_avatar", "authorAvatar"),
    authorHeadline: author.headline ?? pick(raw, "author_headline", "authorHeadline") ?? "",
    agreeCount: num(stats.agree_count ?? stats.agreeCount),
    commentCount: num(stats.comment_count ?? stats.commentCount),
    favoriteCount: num(stats.favorite_count ?? stats.favoriteCount),
    likeCount: num(stats.like_count ?? stats.likeCount),
  };
}

export default function Article() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [article, setArticle] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      setArticle(null);
      try {
        const raw = await fetchArticle(id);
        const next = formatArticle(raw);
        if (!cancelled) {
          if (!next?.id) {
            setError("数据格式异常");
          } else {
            setArticle(next);
          }
        }
      } catch (e) {
        const status = e?.response?.status;
        const msg =
          status === 404
            ? "未找到该文章，或该条目不是文章类型。"
            : e?.response?.data?.message ?? e?.message ?? "加载失败";
        if (!cancelled) setError(String(msg));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="article-page">
      <div className="article-page__toolbar">
        <Link to="/" className="article-page__back">
          ← 返回推荐
        </Link>
      </div>

      {loading ? (
        <div className="article-page__status card">加载中…</div>
      ) : null}

      {!loading && error ? (
        <div className="article-page__status article-page__status--error card">{error}</div>
      ) : null}

      {!loading && !error && article ? (
        <article className="article-page__card card">
          <h1 className="article-page__title">{article.title}</h1>
          <div className="article-page__meta">
            {article.authorAvatar ? (
              <img src={article.authorAvatar} alt="" className="article-page__avatar" />
            ) : (
              <span className="article-page__avatar article-page__avatar--placeholder" />
            )}
            <div className="article-page__author">
              <div className="article-page__author-name">{article.authorName}</div>
              {article.authorHeadline ? (
                <div className="article-page__author-headline">{article.authorHeadline}</div>
              ) : null}
            </div>
          </div>
          <div className="article-page__stats">
            <span>▲ 赞同 {article.agreeCount}</span>
            <span>{article.commentCount} 条评论</span>
            <span>收藏 {article.favoriteCount}</span>
            <span>喜欢 {article.likeCount}</span>
          </div>
          <div className="article-page__body">{article.content}</div>
        </article>
      ) : null}
    </div>
  );
}
