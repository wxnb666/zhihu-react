import { NavLink, Outlet } from "react-router-dom";
import "./MainLayout.scss";
export default function MainLayout() {
  return (
    <div className="main-layout">
      <header className="main-layout__header">
        <div className="main-layout__header-inner">
          <div className="main-layout__brand">知乎</div>

          <nav className="main-layout__nav">
            <NavLink to="/following" className="main-layout__nav-item">
              关注
            </NavLink>
            <NavLink to="/" end className="main-layout__nav-item">
              推荐
            </NavLink>
            <NavLink to="/hot" className="main-layout__nav-item">
              热榜
            </NavLink>
            <NavLink to="/column" className="main-layout__nav-item">
              专栏
            </NavLink>
            <NavLink
              to="/circle"
              className="main-layout__nav-item main-layout__nav-item--badge"
            >
              圈子
              <span className="main-layout__badge" aria-hidden>
                New
              </span>
            </NavLink>
            <span className="main-layout__nav-item">付费咨询</span>
            <span className="main-layout__nav-item">知学堂</span>
          </nav>

          <div className="main-layout__search" role="search">
            <input
              type="search"
              readOnly
              placeholder="搜索问题、文章、用户…"
              className="main-layout__search-input"
            />
            <button
              type="button"
              className="main-layout__search-btn"
              aria-label="搜索"
            >
              搜索
            </button>
          </div>

          <div className="main-layout__actions">
            <span className="main-layout__action-text">消息</span>
            <span className="main-layout__action-text">私信</span>
          </div>
        </div>
      </header>

      <main className="main-layout__content">
        <Outlet />
      </main>
    </div>
  );
}
