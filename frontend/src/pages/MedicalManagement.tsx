import { Button, Card, Drawer, Image, Space, Table, Typography } from 'antd';
import { EditOutlined, FilePdfOutlined, PlusOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { medicalApi } from '../api/medicalApi';
import { CostBarChart } from '../components/charts/CostBarChart';
import { PetAvatar } from '../components/common/PetAvatar';
import { MedicalFormModal } from '../components/medical/MedicalFormModal';
import { VisitType, enumLabels } from '../constants/enums';
import { formatCurrency, formatDate } from '../utils/format';
import type { MedicalRecord } from '../types/medical';

function isImageUrl(url: string) {
  return /\.(jpe?g|png|gif|webp)$/i.test(url);
}

function AttachmentList({ attachments }: { attachments: string[] }) {
  if (!attachments?.length) {
    return <Typography.Text type="secondary">暂无附件</Typography.Text>;
  }
  const images = attachments.filter(isImageUrl);
  const pdfs = attachments.filter((url) => !isImageUrl(url));

  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      {images.length > 0 && (
        <Image.PreviewGroup>
          <Space wrap>
            {images.map((url) => (
              <Image key={url} src={url} width={80} height={80} style={{ objectFit: 'cover', borderRadius: 4 }} />
            ))}
          </Space>
        </Image.PreviewGroup>
      )}
      {pdfs.map((url) => (
        <div key={url} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FilePdfOutlined style={{ color: '#f5222d', fontSize: 20 }} />
          <a href={url} target="_blank" rel="noopener noreferrer" style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {decodeURIComponent(url.split('/').pop() || 'PDF 文件')}
          </a>
        </div>
      ))}
    </Space>
  );
}

export default function MedicalManagement() {
  const client = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ['medical'], queryFn: () => medicalApi.list() });
  const [selected, setSelected] = useState<MedicalRecord>();
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<MedicalRecord>();

  const refresh = () => client.invalidateQueries({ queryKey: ['medical'] });

  const openCreate = () => {
    setEditingRecord(undefined);
    setFormOpen(true);
  };

  const openEdit = () => {
    setEditingRecord(selected);
    setFormOpen(true);
  };

  return (
    <Space direction="vertical" size={20} className="page-block">
      <Space style={{ justifyContent: 'space-between', width: '100%' }}>
        <Typography.Title level={2} style={{ margin: 0 }}>就诊管理</Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>新增就诊记录</Button>
      </Space>
      <Card>
        <Table
          rowKey="id"
          dataSource={data}
          onRow={(record) => ({ onClick: () => setSelected(record), style: { cursor: 'pointer' } })}
          columns={[
            { title: '宠物', render: (_, record) => <Space><PetAvatar name={record.pet?.name || '宠'} species={record.pet!.species} size={32} />{record.pet?.name}</Space> },
            { title: '日期', dataIndex: 'visitDate', render: formatDate },
            { title: '类型', dataIndex: 'type', render: (value: VisitType) => enumLabels[value] },
            { title: '诊断', dataIndex: 'diagnosis' },
            { title: '费用', dataIndex: 'cost', render: formatCurrency },
            { title: '附件', dataIndex: 'attachments', render: (v: string[]) => v?.length ? `${v.length} 个` : '-' },
          ]}
        />
      </Card>
      <Card title="费用统计">
        <CostBarChart records={data} />
      </Card>
      <Drawer
        title="处方详情"
        open={Boolean(selected)}
        onClose={() => setSelected(undefined)}
        width={480}
        extra={selected ? <Button icon={<EditOutlined />} onClick={openEdit}>编辑</Button> : undefined}
      >
        <Space direction="vertical" size={16} style={{ width: '100%' }}>
          <div>
            <Typography.Text type="secondary">处方</Typography.Text>
            <Typography.Paragraph>{selected?.prescription}</Typography.Paragraph>
          </div>
          <div>
            <Typography.Text type="secondary">治疗方案</Typography.Text>
            <Typography.Paragraph>{selected?.treatment}</Typography.Paragraph>
          </div>
          <div>
            <Typography.Text type="secondary">附件</Typography.Text>
            <div style={{ marginTop: 4 }}>
              <AttachmentList attachments={selected?.attachments || []} />
            </div>
          </div>
        </Space>
      </Drawer>
      <MedicalFormModal
        open={formOpen}
        record={editingRecord}
        onClose={() => setFormOpen(false)}
        onSaved={refresh}
      />
    </Space>
  );
}
