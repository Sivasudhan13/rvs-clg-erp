import React from 'react';
import { MdAssignment } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function LessonPlanReport() {
  return (
    <div>
      <PageHeader title="Lesson Plan Report" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdAssignment} title="Lesson Plan Report" description="Lesson plan report module is under development." />
      </div>
    </div>
  );
}
