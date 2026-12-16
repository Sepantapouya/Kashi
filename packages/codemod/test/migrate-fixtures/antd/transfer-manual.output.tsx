import { Transfer } from "antd";

export function Perms({ data, keys }: { data: { key: string; title: string }[]; keys: string[] }) {
  // TODO(kashi-migrate): <Transfer> معادل خودکار ندارد. TransferList کاشی: dataSource ← items با { key, label, description, disabled } (title ← label)؛ targetKeys ← value؛ onChange(targetKeys, direction, moveKeys) ← onChange(value, moved, direction) که direction آن "toTarget" یا "toSource" است (به‌جای right و left)؛ titles، showSearch ← searchable، render ← renderItem، oneWay پشتیبانی نمی‌شود.
  return <Transfer dataSource={data} targetKeys={keys} render={(i) => i.title} />;
}
