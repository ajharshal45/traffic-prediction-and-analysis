import "./homePage.css";
import { Link } from "react-router-dom";
import MapComponent from "../../components/mapComponent/mapComponent";

function HomePage() {
  return (
    <div className="homePage">
      <div className="left">
        <Link to="/pothole" className="btn">Report a Pothole</Link>
        <br />
        <Link to="/complaint" className="btn">Register a Complaint</Link>
        <br />
        <Link to="/event" className="btn">Register an Event</Link>
        <br />
        <Link to="/traffic-status" className="btn">Update Traffic Status</Link>
        <br />
        <Link to="/predictive-analysis" className="btn">Traffic Prediction</Link>
        <br />
        <Link to="/analysis" className="btn">Analyze</Link>
        <br />
        <Link to="/route-comparison" className="btn">Compare Routes</Link>
      </div>
      <div className="right">
        <MapComponent />
      </div>
    </div>
  );
}

export default HomePage;
