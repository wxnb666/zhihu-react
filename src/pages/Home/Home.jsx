import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchHotSearch,
  fetchRecommendFeed,
  normalizeFeedPayload,
  normalizeHotSearchPayload,
} from "../../api/feed.js";
import "./Home.scss";

function num(n) {
  const v = Number(n);
  return Number.isFinite(v) ? v : 0;
}

function pickFeedField(item, snake, camel) {
  if (item == null) return undefined;
  if (snake in item && item[snake] != null) return item[snake];
  if (camel in item) return item[camel];
  return undefined;
}

function formatFeedItem(raw) {
  const author = raw.author ?? raw.user ?? {};
  return {
    id: pickFeedField(raw, "id", "id"),
    type: pickFeedField(raw, "type", "type") ?? "article",
    title: pickFeedField(raw, "title", "title") ?? "",
    excerpt: pickFeedField(raw, "excerpt", "excerpt") ?? "",
    authorId: pickFeedField(raw, "author_id", "authorId"),
    authorName:
      author.nickname ??
      pickFeedField(raw, "author_name", "authorName") ??
      (pickFeedField(raw, "author_id", "authorId") != null
        ? `用户 ${pickFeedField(raw, "author_id", "authorId")}`
        : "匿名用户"),
    authorAvatar:
      author.avatar ?? pickFeedField(raw, "author_avatar", "authorAvatar"),
    agreeCount: num(pickFeedField(raw, "agree_count", "agreeCount")),
    commentCount: num(pickFeedField(raw, "comment_count", "commentCount")),
    favoriteCount: num(pickFeedField(raw, "favorite_count", "favoriteCount")),
    likeCount: num(pickFeedField(raw, "like_count", "likeCount")),
  };
}

function formatHotItem(raw) {
  return {
    id: raw.id,
    keyword: raw.keyword ?? "",
    heatText: raw.heat_text ?? raw.heatText ?? "",
    tag: raw.tag ?? null,
  };
}

function mergeById(prev, next) {
  const seen = new Set(prev.map((x) => x.id));
  const out = [...prev];
  for (const item of next) {
    if (item.id == null || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

export default function Home() {
  const [feedRaw, setFeedRaw] = useState({
    list: [],
    total: 0,
    page: 1,
    pageSize: 10,
  });
  const [feedNoMore, setFeedNoMore] = useState(false);
  const [feedLoading, setFeedLoading] = useState(true);
  const [feedLoadingMore, setFeedLoadingMore] = useState(false);
  const [feedError, setFeedError] = useState(null);

  const [hotList, setHotList] = useState([]);
  const [hotLoading, setHotLoading] = useState(true);
  const [hotError, setHotError] = useState(null);

  const feedItems = useMemo(
    () => feedRaw.list.map(formatFeedItem).filter((x) => x.id != null),
    [feedRaw.list],
  );

  const hasMore = useMemo(() => {
    if (feedNoMore || feedLoading) return false;
    const { list, total } = feedRaw;
    if (!list.length) return false;
    if (total > 0) return list.length < total;
    return true;
  }, [feedRaw, feedNoMore, feedLoading]);

  const loadFeed = useCallback(async (targetPage, append) => {
    if (append) setFeedLoadingMore(true);
    else {
      setFeedLoading(true);
      setFeedError(null);
      setFeedNoMore(false);
    }
    try {
      const res = await fetchRecommendFeed({ page: targetPage, pageSize: 10 });
      const norm = normalizeFeedPayload(res);
      let appendStalled = false;
      setFeedRaw((prev) => {
        if (append) {
          const prevLen = prev.list.length;
          const merged = mergeById(prev.list, norm.list);
          appendStalled = merged.length === prevLen;
          return {
            list: merged,
            total: norm.total > 0 ? norm.total : prev.total,
            page: targetPage,
            pageSize: norm.pageSize || prev.pageSize,
          };
        }
        return {
          ...norm,
          page: targetPage,
          total: norm.total > 0 ? norm.total : norm.list.length,
        };
      });
      if (append && appendStalled) {
        setFeedNoMore(true);
      }
      if (!append && !norm.list.length) {
        setFeedNoMore(true);
      }
      setFeedError(null);
    } catch (e) {
      setFeedError(e?.message ?? "加载失败");
    } finally {
      setFeedLoading(false);
      setFeedLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    loadFeed(1, false);
  }, [loadFeed]);

  const loadHot = useCallback(async () => {
    setHotLoading(true);
    setHotError(null);
    try {
      const res = await fetchHotSearch();
      setHotList(normalizeHotSearchPayload(res).map(formatHotItem));
    } catch (e) {
      setHotError(e?.message ?? "加载失败");
    } finally {
      setHotLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHot();
  }, [loadHot]);

  return (
    <div className="home-page">
      <div className="home-page__main">
        <section className="home-composer card">
          <textarea
            className="home-composer__input"
            placeholder="分享此刻的想法…"
            rows={3}
            readOnly
          />
          <div className="home-composer__toolbar">
            <div className="home-composer__tools">
              <span className="home-composer__tool">#</span>
              <span className="home-composer__tool">表情</span>
              <span className="home-composer__tool">图片</span>
              <span className="home-composer__tool">视频</span>
              <span className="home-composer__tool">投票</span>
            </div>
            <button type="button" className="home-composer__submit">
              发布想法
            </button>
          </div>
          <div className="home-composer__quick">
            <button type="button" className="home-composer__quick-btn">
              提问题
            </button>
            <button type="button" className="home-composer__quick-btn">
              写回答
            </button>
            <button type="button" className="home-composer__quick-btn">
              写文章
            </button>
            <button type="button" className="home-composer__quick-btn">
              发视频
            </button>
          </div>
        </section>

        {feedError ? (
          <div className="home-status card home-status--error">{feedError}</div>
        ) : null}

        {feedLoading ? (
          <div className="home-status card">推荐内容加载中…</div>
        ) : (
          <ul className="home-feed">
            {feedItems.map((item) => (
              <li key={item.id} className="home-feed__item card">
                <div className="home-feed__meta">
                  {item.authorAvatar ? (
                    <img
                      src={item.authorAvatar}
                      alt=""
                      className="home-feed__avatar"
                    />
                  ) : (
                    <span className="home-feed__avatar home-feed__avatar--placeholder" />
                  )}
                  <span className="home-feed__author">{item.authorName}</span>
                  {item.type === "question" ? (
                    <span className="home-feed__chip">问题</span>
                  ) : (
                    <span className="home-feed__chip home-feed__chip--muted">
                      文章
                    </span>
                  )}
                </div>
                <h2 className="home-feed__title-wrap">
                  {item.type === "article" ? (
                    <Link
                      to={`/article/${item.id}`}
                      className="home-feed__title home-feed__title--link"
                    >
                      {item.title}
                    </Link>
                  ) : (
                    <span className="home-feed__title">{item.title}</span>
                  )}
                </h2>
                {item.excerpt ? (
                  <p className="home-feed__excerpt">
                    {item.excerpt}
                    {item.type === "article" ? (
                      <Link
                        to={`/article/${item.id}`}
                        className="home-feed__readmore"
                      >
                        阅读全文
                      </Link>
                    ) : (
                      <span className="home-feed__readmore home-feed__readmore--static">
                        阅读全文
                      </span>
                    )}
                  </p>
                ) : null}
                <div className="home-feed__actions">
                  <button type="button" className="home-feed__agree">
                    <span className="home-feed__agree-main">
                      ▲ 赞同 {item.agreeCount}
                    </span>
                    <span className="home-feed__agree-split" aria-hidden>
                      |
                    </span>
                    <span className="home-feed__agree-down" aria-hidden>
                      ▼
                    </span>
                  </button>
                  <button type="button" className="home-feed__action">
                    {item.commentCount} 条评论
                  </button>
                  <button type="button" className="home-feed__action">
                    收藏
                  </button>
                  <button type="button" className="home-feed__action">
                    喜欢
                  </button>
                  <button type="button" className="home-feed__action">
                    分享
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {!feedLoading && !feedError && feedItems.length === 0 ? (
          <div className="home-status card">暂无推荐内容</div>
        ) : null}

        {!feedLoading && hasMore ? (
          <div className="home-feed__more-wrap">
            <button
              type="button"
              className="home-feed__more"
              disabled={feedLoadingMore}
              onClick={() => loadFeed(Number(feedRaw.page ?? 1) + 1, true)}
            >
              {feedLoadingMore ? "加载中…" : "加载更多"}
            </button>
          </div>
        ) : null}
      </div>

      <aside className="home-page__aside">
        <div className="home-page__aside-top">
          <section className="home-creator card">
            <div className="home-creator__title">创作中心</div>
            <p className="home-creator__desc">
              开启你的第一篇内容，与知友分享见解。
            </p>
            <button type="button" className="home-creator__btn">
              开始创作
            </button>
          </section>

          <section className="home-hot card">
            <div className="home-hot__head">
              <span className="home-hot__title">大家都在搜</span>
              <button
                type="button"
                className="home-hot__refresh"
                onClick={loadHot}
                disabled={hotLoading}
              >
                换一换
              </button>
            </div>
            {hotError ? (
              <div className="home-hot__status home-hot__status--error">
                {hotError}
              </div>
            ) : null}
            {hotLoading && !hotList.length ? (
              <div className="home-hot__status">加载中…</div>
            ) : (
              <ol className="home-hot__list">
                {hotList.map((row, index) => (
                  <li
                    key={row.id ?? `${row.keyword}-${index}`}
                    className="home-hot__row"
                  >
                    <span className="home-hot__keyword">{row.keyword}</span>
                    <span className="home-hot__heat">{row.heatText}</span>
                    {row.tag ? (
                      <span className="home-hot__tag" data-tag={row.tag}>
                        {row.tag}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <div className="home-page__aside-grow" aria-hidden />

        <footer className="home-page__rail card" role="contentinfo">
          <nav className="home-page__rail-links" aria-label="站点信息">
            <span className="home-page__rail-link">帮助中心</span>
            <span className="home-page__rail-dot">·</span>
            <span className="home-page__rail-link">举报中心</span>
            <span className="home-page__rail-dot">·</span>
            <span className="home-page__rail-link">关于知乎</span>
            <span className="home-page__rail-dot">·</span>
            <span className="home-page__rail-link">知乎协议</span>
          </nav>
          <p className="home-page__rail-meta">
            京ICP证110745号 · 京ICP备13052560号-1 · 京公网安备 11010802020088 号
            · 互联网新闻信息服务许可证：11220250001 · 京网文[2025]0422-132 号 ·
            药品医疗器械网络信息服务备案（京）网药械信息备字（2022）第00334号 ·
            广播电视节目制作经营许可证:（京）字第06591号 ·
            互联网宗教信息服务许可证：京（2022）0000078 · 服务热线：400-919-0001
            · Investor Relations · © 2026 知乎 北京智者天下科技有限公司版权所有
            · 违法和不良信息举报：010-82716601 · 举报邮箱：jubao@zhihu.com
          </p>
        </footer>
      </aside>
    </div>
  );
}
