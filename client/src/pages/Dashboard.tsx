import { Card, Col, Row, Statistic, Spin } from 'antd'
import { Bar, Line, Pie } from '@ant-design/charts'
import { useEffect, useMemo, useState } from 'react'
import { apiGetDashboard } from '../api/http'

type DashboardResponse = {
  stats: {
    totalCourses: number
    publishedCourses: number
    totalStudents: number
    activeStudents: number
  }
  charts: {
    enrollment: Array<{ name: string; value: number }>
    activity: Array<{ date: string; label: string; students: number; duration: number }>
    statusDist: Array<{ name: string; value: number }>
    categoryDist: Array<{ name: string; value: number }>
  }
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<DashboardResponse | null>(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await apiGetDashboard()
        if (res.code === 0 && mounted) setData(res.data as DashboardResponse)
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [])

  const activityLineData = useMemo(() => {
    if (!data) return []
    return data.charts.activity.flatMap((item) => [
      { label: item.label, metric: '学习人数', value: item.students },
      { label: item.label, metric: '学习时长(小时)', value: item.duration },
    ])
  }, [data])

  if (loading) return <Spin />
  if (!data) return <Card>加载失败</Card>

  const { stats, charts } = data
  const publishedRate = stats.totalCourses ? ((stats.publishedCourses / stats.totalCourses) * 100).toFixed(2) : '0.00'
  const activeRate = stats.totalStudents ? ((stats.activeStudents / stats.totalStudents) * 100).toFixed(2) : '0.00'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 8, boxSizing: 'border-box' }}>
      <Row gutter={16} style={{ marginLeft: 0, marginRight: 0 }}>
        <Col span={6}>
          <Card>
            <Statistic title="课程总数" value={stats.totalCourses} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="发布率" value={publishedRate} suffix="%" />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="学生总数" value={stats.totalStudents} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="活跃率" value={activeRate} suffix="%" />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginLeft: 0, marginRight: 0 }}>
        <Col span={12}>
          <Card title="课程选课人数（柱状图）">
            <Bar data={charts.enrollment} xField="name" yField="value" height={260} />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="近 7 天学习活跃度（折线图）">
            <Line
              data={activityLineData}
              xField="label"
              yField="value"
              seriesField="metric"
              legend={{ position: 'top' }}
              height={260}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginLeft: 0, marginRight: 0 }}>
        <Col span={12}>
          <Card title="学生状态分布（饼图）">
            <Pie data={charts.statusDist} angleField="value" colorField="name" height={240} />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="课程分类分布（饼图）">
            <Pie data={charts.categoryDist} angleField="value" colorField="name" height={240} />
          </Card>
        </Col>
      </Row>
    </div>
  )
}

