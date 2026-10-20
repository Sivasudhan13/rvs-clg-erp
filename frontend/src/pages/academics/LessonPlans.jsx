import React from 'react';
import { MdAssignment } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function LessonPlans() {
  return (
    <div>
      <PageHeader title="Lesson Plans" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdAssignment} title="Lesson Plans" description="Lesson plan management module is under development." />
      </div>
    </div>
  );
}
