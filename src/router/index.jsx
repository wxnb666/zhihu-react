import { createBrowserRouter, Navigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout.jsx";
import Home from "../pages/Home/Home.jsx";
import Following from "../pages/Following/Following.jsx";
import Hot from "../pages/Hot/Hot.jsx";
import Column from "../pages/Column/Column.jsx";
import Circle from "../pages/Circle/Circle.jsx";
import Article from "../pages/Article/Article.jsx";
import Login from "../pages/Login/login.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";

const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "following",
        element: <Following />,
      },
      {
        path: "hot",
        element: <Hot />,
      },
      {
        path: "column",
        element: <Column />,
      },
      {
        path: "circle",
        element: <Circle />,
      },
      {
        path: "article/:id",
        element: <Article />,
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);
export default router;
