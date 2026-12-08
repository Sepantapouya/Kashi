import { useState } from "react";
import { Table, Tag, Pagination, Progress, Empty } from "antd";
import type { ColumnsType } from "antd/es/table";

interface User {
  id: number;
  name: string;
  status: "active" | "blocked";
  quota: number;
}

const columns: ColumnsType<User> = [
  { title: "نام", dataIndex: "name", key: "name" },
  {
    title: "وضعیت",
    dataIndex: "status",
    key: "status",
    render: (status: User["status"]) => <Tag color={status === "active" ? "green" : "red"}>{status === "active" ? "فعال" : "مسدود"}</Tag>,
  },
  { title: "سهمیه", dataIndex: "quota", key: "quota", render: (quota: number) => <Progress percent={quota} size="small" /> },
];

const users: User[] = [
  { id: 1, name: "سارا", status: "active", quota: 40 },
  { id: 2, name: "علی", status: "blocked", quota: 90 },
];

export function UsersTable() {
  const [page, setPage] = useState(1);
  if (!users.length) return <Empty />;
  return (
    <>
      <Table<User> rowKey="id" columns={columns} dataSource={users} pagination={false} size="small" />
      <Pagination current={page} total={users.length} pageSize={10} onChange={(p) => setPage(p)} />
    </>
  );
}
