import React, { useEffect } from 'react';
import { University } from '../types';

export const ZAMBIAN_UNIVERSITIES: University[] = [
  {
    name: "University of Zambia (UNZA)",
    programs: [
      "School of Natural Sciences",
      "School of Engineering",
      "School of Medicine",
      "School of Humanities and Social Sciences",
      "School of Law",
      "School of Education",
      "School of Mines",
      "School of Veterinary Medicine",
      "School of Agricultural Sciences",
      "School of Public Health"
    ]
  },
  {
    name: "Copperbelt University (CBU)",
    programs: [
      "School of Mines and Mineral Sciences",
      "School of Engineering",
      "School of Built Environment",
      "School of Natural Resources",
      "School of Business",
      "School of Mathematics and Natural Sciences",
      "School of Medicine",
      "School of Information and Communication Technology"
    ]
  },
  {
    name: "Mulungushi University",
    programs: [
      "School of Agriculture and Natural Resources",
      "School of Social Sciences",
      "School of Business Studies",
      "School of Medicine and Health Sciences",
      "School of Science, Engineering and Technology",
      "School of Education"
    ]
  },
  {
    name: "Cavendish University Zambia",
    programs: [
      "School of Medicine",
      "School of Law",
      "School of Business and Info Tech",
      "School of Arts, Education and Social Sciences"
    ]
  },
  {
    name: "Zambia Catholic University",
    programs: [
      "Faculty of Business Management and Finance",
      "Faculty of Education",
      "Faculty of Social Sciences",
      "Faculty of Information Technology"
    ]
  },
  {
    name: "Texila American University",
    programs: [
      "Medicine (MBChB)",
      "Public Health",
      "Business Administration",
      "Information Technology"
    ]
  },
  {
    name: "Lusaka Apex Medical University",
    programs: [
      "Medicine",
      "Nursing",
      "Pharmacy",
      "Physiotherapy",
      "Biomedical Sciences"
    ]
  }
];

interface UniversityPickerProps {
  university: string;
  setUniversity: (u: string) => void;
  program: string;
  setProgram: (p: string) => void;
}

const UniversityPicker: React.FC<UniversityPickerProps> = ({ university, setUniversity, program, setProgram }) => {
  
  // Find currently selected university object
  const selectedUniObj = ZAMBIAN_UNIVERSITIES.find(u => u.name === university);

  // Reset program if university changes
  useEffect(() => {
    if (selectedUniObj && !selectedUniObj.programs.includes(program) && program !== "") {
       setProgram("");
    }
  }, [university, selectedUniObj, program, setProgram]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">Select University</label>
        <div className="relative">
          <select
            value={university}
            onChange={(e) => setUniversity(e.target.value)}
            className="block w-full appearance-none rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-700 shadow-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500 sm:text-sm transition-all"
          >
            <option value="" disabled>Select your institution</option>
            {ZAMBIAN_UNIVERSITIES.map((u) => (
              <option key={u.name} value={u.name}>{u.name}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
          </div>
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">School / Program</label>
        <div className="relative">
          <select
            value={program}
            onChange={(e) => setProgram(e.target.value)}
            disabled={!university}
            className="block w-full appearance-none rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-700 shadow-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500 sm:text-sm transition-all disabled:bg-gray-100 disabled:text-gray-400"
          >
            <option value="" disabled>{university ? "Select Program/School" : "Select University First"}</option>
            {selectedUniObj?.programs.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
           <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UniversityPicker;