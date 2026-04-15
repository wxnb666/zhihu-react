import { Button, Form, Input, message } from "antd";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../../store/authSlice.js";
import "./login.scss";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const token = useSelector((state) => state.auth.token);
  const status = useSelector((state) => state.auth.status);

  useEffect(() => {
    if (token) {
      const from = location.state?.from?.pathname || "/";
      navigate(from, { replace: true });
    }
  }, [token, navigate, location.state]);

  const onFinish = async (values) => {
    try {
      await dispatch(loginUser(values)).unwrap();
      const from = location.state?.from?.pathname || "/";
      navigate(from, { replace: true });
      message.success("登录成功");
    } catch (err) {
      message.error(typeof err === "string" ? err : "登录失败");
    }
  };

  return (
    <div className="loginContainer">
      <img src="src\assets\login-head.png" alt="" className="login-head" />
      <div className="loginForm">
        <div className="loginLeft">
          <div style={{ fontWeight: "bold" }}>打开知乎APP</div>
          <div>在「我的页」右上角打开扫一扫</div>
          <img src="src\assets\login-code.png" alt="" />
          <div>其他扫码方式：微信</div>
        </div>
        <div className="loginRight">
          <Form layout="vertical" onFinish={onFinish} requiredMark={false}>
            <Form.Item
              name="phone"
              label="手机号"
              rules={[{ required: true, message: "请输入手机号" }]}
            >
              <Input placeholder="手机号" autoComplete="username" />
            </Form.Item>

            <Form.Item
              name="password"
              label="密码"
              rules={[{ required: true, message: "请输入密码" }]}
            >
              <Input.Password
                placeholder="密码"
                autoComplete="current-password"
              />
            </Form.Item>

            <Form.Item label={null}>
              <Button
                type="primary"
                htmlType="submit"
                style={{ width: "100%" }}
                loading={status === "loading"}
              >
                登录
              </Button>
            </Form.Item>
          </Form>
          <div
            style={{ color: "#9497a7", fontSize: "12px", marginTop: "50px" }}
          >
            未注册手机验证后自动登录，注册即代表同意《知乎协议》《隐私保护指引》
          </div>
        </div>
      </div>
      <div className="loginBottom">
        知乎专栏圆桌发现移动应用联系我们来知乎工作注册机构号Investor Relations ©
        2026 知乎京ICP证110745号京ICP备13052560号-1京公网安备 11010802020088
        号互联网新闻信息服务许可证：11220250001京网文[2025]0422-132
        号出版物经营许可证药品医疗器械网络信息服务备案（京）网药械信息备字（2022）第00334号
        广播电视节目制作经营许可证:（京）字第06591号互联网宗教信息服务许可证：京（2022）0000078
        侵权举报网上有害信息举报专区儿童色情信息举报专区互联网算法推荐举报专区违法和不良信息举报：010-82716601举报邮箱：jubao@zhihu.com
      </div>
    </div>
  );
};

export default Login;
