import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';

interface WurBannerData {
  siteId: string;
  siteName: string;
  oldSiteWur: number;
  newSiteWur: number;
  effectiveDate: string;
  companyWurCurrent: number;
  companyWurProposed: number;
  deltaAbs: number;
  deltaPercent: number;
  aggregationRule: string;
}

interface WurCompanyUpdateBannerProps {
  bannerData: WurBannerData;
  userCanEditCompanyTargets: boolean;
  onReviewUpdate: () => void;
  onDismiss: () => void;
  onAutoUpdateToggle?: (enabled: boolean) => void;
  className?: string;
}

export function WurCompanyUpdateBanner({
  bannerData,
  userCanEditCompanyTargets,
  onReviewUpdate,
  onDismiss,
  onAutoUpdateToggle,
  className = ''
}: WurCompanyUpdateBannerProps) {

  if (!userCanEditCompanyTargets) {
    return (
      <div 
        role="region" 
        aria-live="polite"
        className={`w-full bg-blue-50 border border-blue-200 rounded-lg p-4 ${className}`}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-blue-900">
                Company WUR target may need an update
              </h3>
              <p className="text-sm text-blue-700 mt-1">
                Recent changes to {bannerData.siteName}'s WUR target may affect your company target. 
                Ask an admin to review and apply updates.
              </p>
              <div className="flex items-center gap-4 mt-2 text-xs text-blue-600">
                <span>Δ vs current company target: {bannerData.deltaAbs.toFixed(3)} ({bannerData.deltaPercent.toFixed(1)}%)</span>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDismiss}
            className="text-blue-600 hover:text-blue-800 hover:bg-blue-100"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div 
      role="region" 
      aria-live="polite"
      className={`w-full bg-amber-50 border border-amber-200 rounded-lg p-4 ${className}`}
    >
      <div className="flex justify-between flex-col">
        <div className="flex items-start gap-3 flex-1">
          <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm font-medium text-amber-900">
              Company WUR target may need an update
            </h3>
            <p className="text-sm text-amber-700 mt-1">
              Recent changes to <span className="font-medium">{bannerData.siteName}</span>'s WUR target affect your company target. 
              Review and apply updates.
            </p>
            
            <div className="flex flex-wrap items-center gap-4 mt-3">
              <div className="flex items-center gap-2 text-xs text-amber-700">
                <span>Δ vs current company target:</span>
                <Badge variant="outline" className="border-amber-300 text-amber-800">
                  {bannerData.deltaAbs > 0 ? (
                    <TrendingUp className="h-3 w-3 mr-1" />
                  ) : (
                    <TrendingDown className="h-3 w-3 mr-1" />
                  )}
                  {Math.abs(bannerData.deltaAbs).toFixed(3)} ({Math.abs(bannerData.deltaPercent).toFixed(1)}%)
                </Badge>
              </div>
              
              <div className="text-xs text-amber-600">
                Updated on: {bannerData.effectiveDate}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 justify-end ml-4 mt-3">
          <Button
            variant="outline"
            size="sm"
            onClick={onDismiss}
            className="text-amber-700 border-amber-300 hover:bg-amber-100"
          >
            Ignore
          </Button>
          <Button
            size="sm"
            onClick={onReviewUpdate}
            className="bg-amber-600 hover:bg-amber-700 text-white"
          >
            Review update
          </Button>
        </div>
      </div>
    </div>
  );
}

export default WurCompanyUpdateBanner;
