import { Button, Layout as AntLayout, Menu } from 'antd'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'

const { Sider, Content, Header } = AntLayout

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()

  const selectedKey =
    location.pathname.startsWith('/courses') ? 'courses'
      : location.pathname.startsWith('/students') ? 'students'
        : location.pathname.startsWith('/summary') ? 'summary'
          : 'dashboard'

  return (
    <AntLayout style={{ minHeight: '100svh' }}>
      <Sider theme="dark" width={220}>
        <div style={{ padding: 18, fontSize: 16, color: '#fff', fontWeight: 600 }}>
          在线学习管理平台
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={[
            { key: 'dashboard', label: <Link to="/dashboard">工作台</Link> },
            { key: 'courses', label: <Link to="/courses">课程管理</Link> },
            { key: 'students', label: <Link to="/students">学生管理</Link> },
            { key: 'summary', label: <Link to="/summary">学习总结</Link> },
          ]}
        />
      </Sider>
      <AntLayout>
        <Header style={{ background: '#fff', padding: '0 16px', display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            onClick={() => {
              localStorage.removeItem('token')
              navigate('/login')
            }}
          >
            退出登录
          </Button>
        </Header>
        <Content style={{ padding: 24 }}>
          <Outlet />
        </Content>
      </AntLayout>
    </AntLayout>
  )
}