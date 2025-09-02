type DiagnosticStatus = "Normal" | "Attention" | "Critical";

interface DiagnosticTest {
  id: number;
  name: string;
  date: string;
  status: DiagnosticStatus;
  icon: string;
}

const diagnostics: DiagnosticTest[] = [
  {
    id: 1,
    name: "Complete Blood Count",
    date: "2025-08-28",
    status: "Normal",
    icon: "Images/test-tube.png",
  },
  {
    id: 2,
    name: "Urine Analysis",
    date: "2025-08-25",
    status: "Attention",
    icon: "Images/urine_sample.png",
  },
  {
    id: 3,
    name: "MRI Brain Scan",
    date: "2025-08-20",
    status: "Critical",
    icon: "Images/MRI_logo.png",
  },
  {
    id: 4,
    name: "Liver Function Test",
    date: "2025-08-10",
    status: "Normal",
    icon: "Images/liver_test.png",
  },
  {
    id: 5,
    name: "X-ray",
    date: "2025-08-20",
    status: "Normal",
    icon: "Images/x-ray.png",
  },
];

const statusColor: Record<DiagnosticStatus, string> = {
  Normal: "text-green-600 bg-green-50",
  Attention: "text-yellow-700 bg-yellow-50",
  Critical: "text-red-700 bg-red-50",
};

const Diagnostics: React.FC = () => {
  return (
    <div className="p-6 bg-white rounded-xl shadow-lg">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Diagnostics</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {diagnostics.map((test) => (
          <div
            key={test.id}
            className="flex items-center justify-between p-4 border rounded-lg shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-4">
              <img src={test.icon} alt={test.name} className="w-10 h-10" />
              <div>
                <h2 className="text-lg font-semibold text-gray-700">
                  {test.name}
                </h2>
                <p className="text-sm text-gray-500">Date: {test.date}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`text-sm font-medium px-3 py-1 rounded-full ${
                  statusColor[test.status]
                }`}
              >
                {test.status}
              </span>
              <button className="text-blue-600 text-sm underline hover:text-blue-800 cursor-pointer">
                Download PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Diagnostics;
