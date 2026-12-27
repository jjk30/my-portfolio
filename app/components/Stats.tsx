import { stats } from "../data";

export default function Stats() {
  return (
    <div className="wrap over stats">
      <p className="intro">My work, in numbers</p>
      <div className="nums">
        {stats.map((stat) => (
          <div key={stat.line}>
            <b>{stat.value}</b>
            <strong>{stat.source}</strong>
            <span>{stat.line}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
