import React from 'react'
import { Link } from 'react-router-dom'
import './routeHistory.css'

const RouteHistory = () => {
  return (
    <div className='btn-container'>
        <Link to="/traffic-calendar" className="btn">Traffic Calendar</Link>
        <Link to="/festival-analysis" className="btn">Festival traffic analysis (last 4 years)</Link>
        <Link to="/last-four-week" className="btn">Last 4 week analysis for a WeekDay</Link>
    </div>
  )
}

export default RouteHistory;