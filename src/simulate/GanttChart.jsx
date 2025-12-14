import React from "react";

const GanttChart = ({ serverTasks }) => {
  if (!serverTasks || serverTasks.length === 0) return <p>No server tasks to display.</p>;

  const allTimes = serverTasks.flatMap(server =>
    server.map(task => [task.start, task.finish])
  ).flat();

  const maxTime = allTimes.length > 0 ? Math.max(...allTimes) : 1;
  const unitWidth = 40; // width per time unit

  return (
    <div
      style={{
        width: "100%",        // outer container fixed
        overflowX: "auto",    // scrollable
        border: "1px solid black",
        padding: "10px",
      }}
    >
      {/* Inner scrollable chart container */}
      <div
        style={{
          display: "inline-block",  // inner container grows naturally
          whiteSpace: "nowrap",
        }}
      >
        {serverTasks.map((tasks, sIndex) => (
          <div key={sIndex} style={{ marginBottom: "35px" }}>
            <strong>Server {sIndex + 1}</strong>

            {/* Gantt Bar */}
            <div
              style={{
                position: "relative",
                height: "35px",
                marginTop: "8px",
                borderBottom: "1px solid #aaa",
              }}
            >
              {tasks.map((task, tIndex) => {
                const width = Math.max(task.finish - task.start, 0);
                return (
                  <div
                    key={tIndex}
                    title={`Patient ${task.process + 1}\nStart: ${task.start}\nFinish: ${task.finish}`}
                    style={{
                      position: "absolute",
                      left: `${task.start * unitWidth}px`,
                      width: `${width * unitWidth}px`,
                      height: "100%",
                      backgroundColor: "#2f2f2f",
                      border: "1px solid #000",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "12px",
                      fontWeight: "bold",
                      minWidth: "20px",
                      color:"white"
                    }}
                  >
                    P{task.process + 1}
                  </div>
                );
              })}
            </div>

            {/* Time Scale */}
            <div
              style={{
                position: "relative",
                height: "18px",
                fontSize: "12px",
                marginTop: "2px",
              }}
            >
              {[...Array(Math.ceil(maxTime) + 1).keys()].map((time) => (
                <div
                  key={time}
                  style={{
                    position: "absolute",
                    left: `${time * unitWidth}px`,
                    transform: "translateX(-50%)", // fixed quote here
                  }}
                >
                  {time}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GanttChart;
