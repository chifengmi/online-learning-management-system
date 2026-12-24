import { Button, Card, Form, Input, message } from 'antd'
import { useNavigate } from 'react-router-dom'
import { apiLogin } from '../api/http'

type LoginFormValues = {
  username: string
  password: string
}

export default function Login() {
  const navigate = useNavigate()

  const onFinish = async (values: LoginFormValues) => {
    try {
      const res = await apiLogin(values)
      if (res.code !== 0) {
        message.error(res.msg || '登录失败')
        return
      }

      localStorage.setItem('token', res.data.token)
      message.success('登录成功')
      navigate('/')
    } catch (err: unknown) {
      const axiosMsg =
        typeof err === 'object' && err !== null && 'response' in err
          ? (err as { response?: { data?: { msg?: string } } }).response?.data?.msg
          : undefined
      message.error(axiosMsg || '登录失败')
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>
      <Card title="在线学习管理平台" style={{ width: 380 }}>
        <Form<LoginFormValues>
          layout="vertical"
          autoComplete="off"
          onFinish={onFinish}
        >
          <Form.Item<LoginFormValues>
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input placeholder="请输入用户名" autoComplete="off" />
          </Form.Item>
          <Form.Item<LoginFormValues>
            name="password"
            label="密码"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password placeholder="请输入密码" autoComplete="new-password" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
              登录
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}