import React from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend
);
import { Line } from 'react-chartjs-2'
const Prog_chart = () => {
  const data = {
    labels: ['week 0', 'week 1', 'week 2','week 3'],
    datasets: [
      {
        label:'DBMS',
        data: [10, 20, 40,65],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)', 
        tension: 0.4,

      },{
        label:'DSA',
         data: [5, 25, 30 , 40],
        borderColor: 'yellow',
        tension: 0.4,
        
      },{
        label:'OS',
         data: [5, 18, 35,55],
        borderColor: 'green',
        tension: 0.4,
        
      },{
        label:'SQL',
         data: [5, 10, 20 , 35],
        borderColor: 'red',
        tension: 0.4,
        
      }
    ],
  }

  return <Line data={data} />
}

export default Prog_chart