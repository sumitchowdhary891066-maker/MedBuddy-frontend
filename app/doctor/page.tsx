import Header from "../components/Header";
import HomePage from "../components/HomePage";

const page = () => {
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
};

export default page;
