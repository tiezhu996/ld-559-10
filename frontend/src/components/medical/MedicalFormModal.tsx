import { DatePicker, Form, Input, InputNumber, Modal, Select, Upload, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import type { UploadFile } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { medicalApi } from '../../api/medicalApi';
import { VisitType, enumLabels } from '../../constants/enums';
import type { MedicalRecord } from '../../types/medical';

const ACCEPT_TYPES = '.jpg,.jpeg,.png,.gif,.webp,.pdf';
const MAX_FILE_SIZE = 5 * 1024 * 1024;

interface FormValues {
  petId: string;
  vetId: string;
  clinicId: string;
  visitDate: any;
  type: VisitType;
  diagnosis: string;
  treatment: string;
  prescription: string;
  cost: number;
  nextVisitDate?: any;
}

interface MedicalFormModalProps {
  open: boolean;
  record?: MedicalRecord;
  onClose: () => void;
  onSaved: () => void;
}

export function MedicalFormModal({ open, record, onClose, onSaved }: MedicalFormModalProps) {
  const [form] = Form.useForm<FormValues>();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const isEdit = Boolean(record);

  useEffect(() => {
    if (open && record) {
      form.setFieldsValue({
        ...record,
        visitDate: record.visitDate ? dayjs(record.visitDate) : undefined,
        nextVisitDate: record.nextVisitDate ? dayjs(record.nextVisitDate) : undefined,
      });
      setFileList(
        (record.attachments || []).map((url, idx) => ({
          uid: `existing-${idx}`,
          name: url.split('/').pop() || `附件${idx + 1}`,
          status: 'done' as const,
          url,
        })),
      );
    } else if (open) {
      form.resetFields();
      setFileList([]);
    }
  }, [open, record, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setUploading(true);

      const attachmentUrls: string[] = [];
      for (const file of fileList) {
        if (file.status === 'done' && file.url) {
          attachmentUrls.push(file.url);
        } else if (file.originFileObj) {
          const res = await medicalApi.upload(file.originFileObj);
          const url = (res.data as any)?.data?.url || (res.data as any)?.url;
          if (url) attachmentUrls.push(url);
        }
      }

      const payload = {
        ...values,
        visitDate: values.visitDate?.format('YYYY-MM-DD'),
        nextVisitDate: values.nextVisitDate?.format('YYYY-MM-DD') || undefined,
        attachments: attachmentUrls,
      };

      if (isEdit && record) {
        await medicalApi.update(record.id, payload);
        message.success('编辑成功');
      } else {
        await medicalApi.create(payload);
        message.success('创建成功');
      }

      onSaved();
      onClose();
    } catch {
    } finally {
      setUploading(false);
    }
  };

  const beforeUpload = (file: File) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      message.error('仅支持图片和 PDF 文件');
      return Upload.LIST_IGNORE;
    }
    if (file.size > MAX_FILE_SIZE) {
      message.error('文件大小不能超过 5MB');
      return Upload.LIST_IGNORE;
    }
    return true;
  };

  const customUpload = async (options: any) => {
    const { file, onSuccess, onError } = options;
    try {
      const res = await medicalApi.upload(file);
      const url = (res.data as any)?.data?.url || (res.data as any)?.url;
      onSuccess({ url }, new XMLHttpRequest());
    } catch (err: any) {
      onError(err);
    }
  };

  return (
    <Modal
      title={isEdit ? '编辑就诊记录' : '新增就诊记录'}
      open={open}
      onOk={handleSubmit}
      onCancel={onClose}
      confirmLoading={uploading}
      width={600}
      destroyOnClose
    >
      <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
        <Form.Item name="petId" label="宠物 ID" rules={[{ required: true, message: '请输入宠物 ID' }]}>
          <Input placeholder="如 pet-demo-1" />
        </Form.Item>
        <Form.Item name="vetId" label="兽医 ID" rules={[{ required: true, message: '请输入兽医 ID' }]}>
          <Input placeholder="如 vet-demo" />
        </Form.Item>
        <Form.Item name="clinicId" label="诊所 ID" rules={[{ required: true, message: '请输入诊所 ID' }]}>
          <Input placeholder="如 clinic-demo" />
        </Form.Item>
        <Form.Item name="visitDate" label="就诊日期" rules={[{ required: true, message: '请选择就诊日期' }]}>
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="type" label="就诊类型" rules={[{ required: true, message: '请选择就诊类型' }]}>
          <Select placeholder="请选择">
            {Object.values(VisitType).map((v) => (
              <Select.Option key={v} value={v}>{enumLabels[v]}</Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="diagnosis" label="诊断" rules={[{ required: true, message: '请输入诊断信息' }]}>
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item name="treatment" label="治疗方案" rules={[{ required: true, message: '请输入治疗方案' }]}>
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item name="prescription" label="处方" rules={[{ required: true, message: '请输入处方' }]}>
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item name="cost" label="费用" rules={[{ required: true, message: '请输入费用' }]}>
          <InputNumber min={0} style={{ width: '100%' }} prefix="¥" />
        </Form.Item>
        <Form.Item name="nextVisitDate" label="下次就诊日期">
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="附件（化验单 / 影像报告）">
          <Upload
            fileList={fileList}
            onChange={({ fileList: newList }) => setFileList(newList)}
            beforeUpload={beforeUpload}
            customRequest={customUpload}
            accept={ACCEPT_TYPES}
            listType="picture-card"
            multiple
          >
            {fileList.length >= 9 ? null : (
              <div>
                <PlusOutlined />
                <div style={{ marginTop: 8 }}>上传</div>
              </div>
            )}
          </Upload>
          <div style={{ color: '#999', fontSize: 12 }}>支持 JPG/PNG/GIF/WebP/PDF，单文件不超过 5MB</div>
        </Form.Item>
      </Form>
    </Modal>
  );
}
