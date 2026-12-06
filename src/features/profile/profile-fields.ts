import type { DetailKey, EditableRole } from './profile-schema';

interface DetailField {
  name: DetailKey;
  label: string;
  kind?: 'textarea' | 'date' | 'tel' | 'number' | 'url';
}

const phone = { name: 'phone', label: 'Điện thoại', kind: 'tel' } as const;
const bio = { name: 'bio', label: 'Giới thiệu', kind: 'textarea' } as const;

export const profileGroups = {
  student: [
    {
      title: 'Thông tin học viên',
      fields: [
        phone,
        { name: 'birth_date', label: 'Ngày sinh', kind: 'date' },
        { name: 'school', label: 'Trường hoặc đại học' },
        { name: 'major', label: 'Chuyên ngành' },
        { name: 'class_name', label: 'Lớp' },
        { name: 'student_code', label: 'Mã sinh viên' },
        { name: 'study_level', label: 'Năm học hoặc trình độ' },
      ],
    },
    {
      title: 'Sở thích và mục tiêu',
      fields: [
        bio,
        { name: 'interests', label: 'Sở thích', kind: 'textarea' },
        { name: 'learning_goals', label: 'Mục tiêu học tập', kind: 'textarea' },
      ],
    },
  ],
  instructor: [
    {
      title: 'Thông tin nghề nghiệp',
      fields: [
        phone,
        { name: 'organization', label: 'Đơn vị công tác' },
        { name: 'job_title', label: 'Chức vụ' },
        { name: 'department', label: 'Khoa' },
        { name: 'degree', label: 'Học vị tự khai' },
        { name: 'specialty', label: 'Chuyên môn' },
        {
          name: 'experience_years',
          label: 'Số năm kinh nghiệm',
          kind: 'number',
        },
      ],
    },
    {
      title: 'Giới thiệu và năng lực',
      fields: [
        bio,
        { name: 'skills', label: 'Kỹ năng', kind: 'textarea' },
        { name: 'website', label: 'Portfolio hoặc website', kind: 'url' },
      ],
    },
  ],
} satisfies Record<EditableRole, { title: string; fields: DetailField[] }[]>;
