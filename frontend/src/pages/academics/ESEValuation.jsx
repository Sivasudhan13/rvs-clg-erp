import React from 'react';
import { MdRateReview } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function ESEValuation() {
  return (
    <div>
      <PageHeader title="ESE Online Valuation" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdRateReview}
          title="ESE Online Valuation"
          description="ESE online valuation module is under development."
        />
      </div>
    </div>
  );
}
