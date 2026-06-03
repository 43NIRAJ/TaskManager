import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis, } from "recharts";

const Chart = ({data}) => {
  return (
    <ResponsiveContainer width={"100%"} height={500}>
      <BarChart width={150} height={40} data={data}>
        <XAxis dataKey={"name"}></XAxis>
        <YAxis dataKey={'total'}></YAxis>
        <Tooltip/>
        <Legend/>
        <CartesianGrid strokeDasharray="3 3"/>
        <Bar dataKey="total" fill="#4476d8"></Bar>
      </BarChart>

    </ResponsiveContainer>
  );
};

export default Chart;
