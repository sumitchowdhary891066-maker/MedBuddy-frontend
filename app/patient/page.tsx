import Header from "../components/Header";
import HomePage from "../components/HomePage";

// src/app/provider/page.tsx
export default function PatientPage() {
  return (
    <div>
      <div>
        <Header />
      </div>
       <div className="pt-18">
        <HomePage />
      </div>
    </div>
  );
}
