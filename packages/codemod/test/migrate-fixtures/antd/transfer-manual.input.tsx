import { Transfer } from "antd";

export function Perms({ data, keys }: { data: { key: string; title: string }[]; keys: string[] }) {
  return <Transfer dataSource={data} targetKeys={keys} render={(i) => i.title} />;
}
