interface DecisionTabProps {
  onNavigateToApplicant: (tabId: string, expandSection?: string) => void;
  applicationData: {
    id: string;
    building: string;
    unit: string;
    program: string;
    ami: string;
    householdSize: number;
    recertificationDate: string;
    leaseTerm: string;
    applicants: Array<{
      id: string;
      name: string;
      role: string;
      email: string;
      phone: string;
      progress: number;
    }>;
    keyEvents: {
      submitted: string;
      submittedBy: string;
    };
    householdIncome: {
      totalVerified: number;
      amiLimit: number;
      amiPercentage: number;
      isUnderLimit: boolean;
    };
  };
  children?: React.ReactNode;
}

const DecisionTab = ({ children }: DecisionTabProps) => {
  return <div>{children}</div>;
};

export default DecisionTab;
