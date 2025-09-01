import React from "react";

type RecordType = "Prescription" | "Lab Report" | "X-Ray" | "MRI" | "Other";

interface HealthRecord {
  id: number;
  title: string;
  date: string;
  type: RecordType;
  fileType: "pdf" | "jpg" | "png";
  fileIcon: string;
}

const records: HealthRecord[] = [
  {
    id: 1,
    title: "Blood Test Report",
    date: "2025-08-25",
    type: "Lab Report",
    fileType: "pdf",
    fileIcon: "/Images/pdf.png",
  },
  {
    id: 2,
    title: "MRI Scan - Brain",
    date: "2025-07-20",
    type: "MRI",
    fileType: "jpg",
    fileIcon: "/Images/jpg.png",
  },
  {
    id: 3,
    title: "Prescription - Dr. Adams",
    date: "2025-08-15",
    type: "Prescription",
    fileType: "pdf",
    fileIcon: "/Images/pdf.png",
  },
  {
    id: 4,
    title: "X-Ray - Chest",
    date: "2025-06-10",
    type: "X-Ray",
    fileType: "png",
    fileIcon: "/Images/png.png",
  },
];

const Records: React.FC = () => {
  return (
    <div className="p-6 bg-white rounded-xl shadow-lg">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Medical Records</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {records.map((record) => (
          <div
            key={record.id}
            className="flex items-center justify-between p-4 border rounded-lg shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-4">
              <img
                src={record.fileIcon}
                alt={record.fileType}
                className="w-10 h-10"
              />
              <div>
                <h2 className="text-md font-medium text-gray-800">
                  {record.title}
                </h2>
                <p className="text-sm text-gray-500">
                  {record.date} &middot; {record.type}
                </p>
              </div>
            </div>
            <div>
              <button className="text-blue-600 text-sm underline hover:text-blue-800 cursor-pointer">
                Download
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Records;
