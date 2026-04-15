import { Button, Typography } from "antd";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../../store/authSlice.js";

export default function Home() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  return (
    <div style={{ padding: 24 }}>
      <Typography.Title level={4}>已登录</Typography.Title>
      <Button type="primary" danger onClick={handleLogout}>
        退出登录
      </Button>
    </div>
  );
}
