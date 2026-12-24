import {
  Button,
  Card,
  Form,
  Input,
  message,
  Modal,
  Select,
  Space,
  Spin,
  Table,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useEffect, useMemo, useState } from 'react'
import { apiDeleteStudent, apiGetCourses, apiGetStudentClasses, apiGetStudents, apiCreateStudent, apiUpdateStudent } from '../api/http'

type StudentStatus = 'active' | 'inactive'

type CourseOption = { id: number; name: string }

type Student = {
  id: number
  name: string
  student_no: string
  class_name: string
  phone: string
  email: string
  status: StudentStatus
  course_ids: number[]
  created_at: string
  updated_at: string
}

type StudentListResp = {
  list: Student[]
  total: number
  page: number
  pageSize: number
}

type StudentFormValues = {
  name: string
  student_no: string
  class_name?: string
  phone?: string
  email?: string
  status?: StudentStatus
  course_ids?: number[]
}

function extractErrorMessage(err: unknown) {
  if (typeof err === 'object' && err !== null && 'response' in err) {
    const e = err as { response?: { data?: { msg?: string } } }
    return e.response?.data?.msg
  }
  if (err instanceof Error) return err.message
  return undefined
}

export default function Students() {
  const [loading, setLoading] = useState(true)
  const [classes, setClasses] = useState<string[]>([])
  const [courses, setCourses] = useState<CourseOption[]>([])

  const courseNameMap = useMemo(() => new Map(courses.map((c) => [c.id, c.name])), [courses])

  const [keyword, setKeyword] = useState('')
  const [className, setClassName] = useState<string | undefined>(undefined)
  const [status, setStatus] = useState<StudentStatus | undefined>(undefined)

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [list, setList] = useState<Student[]>([])

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Student | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [form] = Form.useForm<StudentFormValues>()

  const fetchCourses = async () => {
    const res = await apiGetCourses({ page: 1, pageSize: 1000 })
    if (res.code !== 0) throw new Error(res.msg)
    const payload = res.data as unknown as { list: Array<{ id: number; name: string }> }
    setCourses(payload.list.map((c) => ({ id: c.id, name: c.name })))
  }

  const fetchClasses = async () => {
    const res = await apiGetStudentClasses()
    if (res.code !== 0) throw new Error(res.msg)
    setClasses(res.data)
  }

  const fetchList = async () => {
    setLoading(true)
    try {
      const res = await apiGetStudents({
        keyword,
        className,
        status,
        page,
        pageSize,
      })
      if (res.code !== 0) throw new Error(res.msg)
      const payload = res.data as unknown as StudentListResp
      setList(payload.list)
      setTotal(payload.total)
      setPage(payload.page)
      setPageSize(payload.pageSize)
    } catch (err: unknown) {
      message.error(extractErrorMessage(err) || '学生列表加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        await Promise.all([fetchClasses(), fetchCourses()])
        if (!mounted) return
        await fetchList()
      } finally {
        // ignore
      }
    })()
    return () => {
      mounted = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    fetchList()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, keyword, className, status])

  const openAdd = () => {
    setEditing(null)
    form.resetFields()
    setModalOpen(true)
  }

  const openEdit = (s: Student) => {
    setEditing(s)
    form.setFieldsValue({
      name: s.name,
      student_no: s.student_no,
      class_name: s.class_name,
      phone: s.phone,
      email: s.email,
      status: s.status,
      course_ids: s.course_ids,
    })
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditing(null)
  }

  const handleSubmit = async (values: StudentFormValues) => {
    setSubmitting(true)
    try {
      const payload = {
        name: values.name,
        student_no: values.student_no,
        class_name: values.class_name || '',
        phone: values.phone || '',
        email: values.email || '',
        status: values.status || 'active',
        course_ids: values.course_ids || [],
      }
      if (editing) {
        await apiUpdateStudent(editing.id, payload)
        message.success('修改成功')
      } else {
        await apiCreateStudent(payload)
        message.success('添加成功')
      }
      closeModal()
      fetchList()
    } catch (err: unknown) {
      message.error(extractErrorMessage(err) || '操作失败')
    } finally {
      setSubmitting(false)
    }
  }

  const deleteStudent = (id: number) => {
    Modal.confirm({
      title: '确认删除该学生？',
      okText: '确认',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await apiDeleteStudent(id)
          message.success('删除成功')
          fetchList()
        } catch (err: unknown) {
          message.error(extractErrorMessage(err) || '删除失败')
        }
      },
    })
  }

  const columns: ColumnsType<Student> = [
    { title: '姓名', dataIndex: 'name' },
    { title: '学号', dataIndex: 'student_no' },
    { title: '班级', dataIndex: 'class_name' },
    {
      title: '状态',
      dataIndex: 'status',
      render: (v: StudentStatus) => (v === 'active' ? 'active' : 'inactive'),
    },
    {
      title: '课程',
      dataIndex: 'course_ids',
      render: (ids: number[]) => (ids || []).map((id) => courseNameMap.get(id) || id).join(', '),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: unknown, record: Student) => (
        <Space>
          <Button size="small" onClick={() => openEdit(record)}>
            编辑
          </Button>
          <Button danger size="small" onClick={() => deleteStudent(record.id)}>
            删除
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <Card title="学生管理（支持增删改查 + 多选课程）">
      <Spin spinning={loading} tip="加载中...">
        <Space style={{ marginBottom: 16 }} wrap>
          <Input
            placeholder="按姓名/学号搜索"
            style={{ width: 260 }}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <Select
            placeholder="班级"
            allowClear
            value={className}
            onChange={(v) => setClassName(v)}
            style={{ width: 200 }}
            options={classes.map((c) => ({ value: c, label: c }))}
          />
          <Select
            placeholder="状态"
            allowClear
            value={status}
            onChange={(v) => setStatus(v)}
            style={{ width: 160 }}
            options={[
              { value: 'active', label: 'active' },
              { value: 'inactive', label: 'inactive' },
            ]}
          />
          <Button type="primary" onClick={openAdd}>
            新增学生
          </Button>
        </Space>

        <Table<Student>
          rowKey="id"
          columns={columns}
          dataSource={list}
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
      </Spin>

      <Modal
        open={modalOpen}
        title={editing ? '编辑学生' : '新增学生'}
        onCancel={closeModal}
        onOk={() => form.submit()}
        okText={editing ? '保存' : '添加'}
        confirmLoading={submitting}
        destroyOnClose
      >
        <Form<StudentFormValues>
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ status: 'active', course_ids: [] }}
        >
          <Form.Item<StudentFormValues>
            name="name"
            label="姓名"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item<StudentFormValues>
            name="student_no"
            label="学号"
            rules={[{ required: true, message: '请输入学号' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item<StudentFormValues> name="class_name" label="班级">
            <Input />
          </Form.Item>

          <Form.Item<StudentFormValues> name="phone" label="电话">
            <Input />
          </Form.Item>

          <Form.Item<StudentFormValues> name="email" label="邮箱">
            <Input />
          </Form.Item>

          <Form.Item<StudentFormValues> name="status" label="状态">
            <Select options={[{ value: 'active', label: 'active' }, { value: 'inactive', label: 'inactive' }]} />
          </Form.Item>

          <Form.Item<StudentFormValues> name="course_ids" label="课程（多选）">
            <Select
              mode="multiple"
              allowClear
              options={courses.map((c) => ({ value: c.id, label: c.name }))}
              style={{ width: '100%' }}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  )
}

