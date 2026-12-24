import { Button, Card, Form, Input, InputNumber, message, Modal, Select, Space, Table } from 'antd'
import { useEffect, useState } from 'react'
import { apiGetCourses } from '../api/http'
import { api } from '../api/http'

type CourseStatus = 'published' | 'draft'

type Course = {
  id: number
  name: string
  description: string
  instructor: string
  category: string
  status: CourseStatus
  student_count: number
  lesson_count: number
  created_at: string
  updated_at: string
}

type ApiListResp<T> = {
  list: T[]
  total: number
  page: number
  pageSize: number
}

type CourseFormValues = {
  name: string
  description?: string
  instructor?: string
  category?: string
  status?: CourseStatus
  lesson_count?: number
}

export default function Courses() {
  const [loading, setLoading] = useState(true)
  const [list, setList] = useState<Course[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<string | undefined>(undefined)
  const [category, setCategory] = useState<string | undefined>(undefined)

  const [categories, setCategories] = useState<string[]>([])

  const [sortField, setSortField] = useState<string | undefined>(undefined)
  const [sortOrder, setSortOrder] = useState<'ascend' | 'descend' | undefined>(undefined)

  const [editing, setEditing] = useState<Course | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form] = Form.useForm<CourseFormValues>()

  const filteredStatus = status && status !== 'all' ? status : undefined

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const catRes = await api.get('/courses/categories')
        if (mounted && catRes.data.code === 0) setCategories(catRes.data.data)
      } finally {
        // ignore
      }
    })()
    return () => {
      mounted = false
    }
  }, [])

  const fetchList = async () => {
    setLoading(true)
    try {
      const res = await apiGetCourses({
        keyword,
        status: filteredStatus,
        category,
        page,
        pageSize,
        sortField,
        sortOrder,
      })
      const payload = res.data as ApiListResp<Course>
      if (res.code === 0) {
        setList(payload.list)
        setTotal(payload.total)
      }
    } catch {
      message.error('课程列表加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchList()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize])

  useEffect(() => {
    setPage(1)
    fetchList()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword, filteredStatus, category, sortField, sortOrder])

  const courseFormTitle = editing ? '编辑课程' : '新增课程'

  const openAdd = () => {
    setEditing(null)
    form.resetFields()
    setModalOpen(true)
  }

  const openEdit = (course: Course) => {
    setEditing(course)
    form.setFieldsValue({
      name: course.name,
      description: course.description,
      instructor: course.instructor,
      category: course.category,
      status: course.status,
      lesson_count: course.lesson_count,
    })
    setModalOpen(true)
  }

  const submitForm = async () => {
    try {
      const values = await form.validateFields()
      setSubmitting(true)

      const payload = {
        name: values.name,
        description: values.description || '',
        instructor: values.instructor || '',
        category: values.category || '',
        status: values.status || 'draft',
        lesson_count: values.lesson_count ?? 0,
      }

      if (editing) {
        const res = await api.put(`/courses/${editing.id}`, payload)
        if (res.data.code !== 0) throw new Error(res.data.msg || '更新失败')
        message.success('更新成功')
      } else {
        const res = await api.post('/courses', payload)
        if (res.data.code !== 0) throw new Error(res.data.msg || '创建失败')
        message.success('创建成功')
      }

      setModalOpen(false)
      fetchList()
    } catch (err: unknown) {
      const axiosMsg =
        typeof err === 'object' && err !== null && 'response' in err
          ? (err as { response?: { data?: { msg?: string } } }).response?.data?.msg
          : undefined
      message.error(axiosMsg || '操作失败')
    } finally {
      setSubmitting(false)
    }
  }

  const toggleStatus = async (id: number) => {
    try {
      await api.patch(`/courses/${id}/status`)
      message.success('状态切换成功')
      fetchList()
    } catch {
      message.error('状态切换失败')
    }
  }

  const deleteCourse = (id: number) => {
    Modal.confirm({
      title: '确认删除该课程？',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        try {
          await api.delete(`/courses/${id}`)
          message.success('删除成功')
          fetchList()
        } catch {
          message.error('删除失败')
        }
      },
    })
  }

  const columns = [
    { title: '课程名', dataIndex: 'name' },
    { title: '讲师', dataIndex: 'instructor' },
    { title: '分类', dataIndex: 'category' },
    { title: '状态', dataIndex: 'status' },
    {
      title: '选课人数',
      dataIndex: 'student_count',
      sorter: true,
      sortOrder: sortField === 'student_count' ? sortOrder : undefined,
    },
    { title: '课时数', dataIndex: 'lesson_count' },
    {
      title: '操作',
      key: 'actions',
      render: (_: unknown, record: Course) => (
        <Space>
          <Button size="small" onClick={() => toggleStatus(record.id)}>
            {record.status === 'published' ? '下架' : '发布'}
          </Button>
          <Button size="small" onClick={() => openEdit(record)}>
            编辑
          </Button>
          <Button danger size="small" onClick={() => deleteCourse(record.id)}>
            删除
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <Card
      title="课程管理（新增/编辑/删除 + 发布/下架）"
      extra={
        <Button type="primary" onClick={openAdd}>
          新增课程
        </Button>
      }
    >
      <Space style={{ marginBottom: 16 }} wrap>
        <Input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="按课程名/讲师搜索"
          style={{ width: 260 }}
        />
        <Select
          value={status}
          onChange={(v) => setStatus(v)}
          options={[
            { value: undefined, label: '状态：全部' },
            { value: 'published', label: 'published' },
            { value: 'draft', label: 'draft' },
          ]}
          style={{ width: 160 }}
          allowClear
        />
        <Select
          value={category}
          onChange={(v) => setCategory(v)}
          placeholder="选择分类"
          options={categories.map((c) => ({ value: c, label: c }))}
          style={{ width: 200 }}
          allowClear
        />
      </Space>

      <Table<Course>
        rowKey="id"
        loading={loading}
        dataSource={list}
        columns={columns}
        onChange={(_pagination, _filters, sorter) => {
          if (Array.isArray(sorter)) return
          if (!sorter) {
            setSortField(undefined)
            setSortOrder(undefined)
            return
          }

          const field = (sorter as { field?: string }).field
          if (field !== 'student_count') return

          if (sorter.order === 'ascend' || sorter.order === 'descend') {
            setSortField('student_count')
            setSortOrder(sorter.order)
            setPage(1)
          } else {
            setSortField(undefined)
            setSortOrder(undefined)
            setPage(1)
          }
        }}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          onChange: (p, ps) => {
            setPage(p)
            setPageSize(ps ?? 10)
          },
        }}
      />

      <Modal
        open={modalOpen}
        title={courseFormTitle}
        onCancel={() => setModalOpen(false)}
        onOk={submitForm}
        confirmLoading={submitting}
        okText={editing ? '保存' : '创建'}
      >
        <Form<CourseFormValues> form={form} layout="vertical" initialValues={{ status: 'draft', lesson_count: 0 }}>
          <Form.Item<CourseFormValues>
            name="name"
            label="课程名称"
            rules={[{ required: true, message: '请输入课程名称' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item<CourseFormValues> name="instructor" label="讲师">
            <Input />
          </Form.Item>

          <Form.Item<CourseFormValues> name="category" label="分类">
            <Input />
          </Form.Item>

          <Form.Item<CourseFormValues> name="status" label="状态">
            <Select options={[{ value: 'draft', label: 'draft' }, { value: 'published', label: 'published' }]} />
          </Form.Item>

          <Form.Item<CourseFormValues> name="lesson_count" label="课时数">
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>

          <Form.Item<CourseFormValues> name="description" label="课程描述">
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  )
}

