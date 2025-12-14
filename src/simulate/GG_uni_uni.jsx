import React, { useState } from "react";
import GanttChart from "./GanttChart";
import Graph from "./Graph";


function MultiServerSimulation() {
  const [a, seta] = useState(1);
  const [b, setb] = useState(5);
  const [server, setServer] = useState(2);
  const [results, setResults] = useState(null);

  const UniCumulative = (a, b, k) => {
    if (k < a) return 0;
    if (k > b) return 1;
    return (k - a) / (b - a);
  };

  const uniformInt = (min, max) => Math.floor(Math.random() * (max - min + 1) + min);

  const runSimulation = () => {
    const cpArray = [];
    const ranges = [];
    let cp = 0;
    let i = 0;
    const EPS = 1e-6;

    while (true) {
      const nextCp = UniCumulative(a, b, i);
      ranges.push({ lower: cp, upper: nextCp, minVal: i });
      cpArray.push(nextCp);
      cp = nextCp;
      if (cp >= 1 - EPS) {
        cpArray[cpArray.length - 1] = 1;
        ranges[ranges.length - 1].upper = 1;
        break;
      }
      i++;
    }

    const CustomerCount = cpArray.length;

    const serviceTimes = Array.from({ length: CustomerCount }, () => {
      const minS = a || 1;
      const maxS = b || Math.max(minS + 1, 5);
      let s;
      do {
        s = uniformInt(minS, maxS);
      } while (s < 1);
      return s;
    });

    const interArrival = [];
    for (let i = 1; i < cpArray.length; i++) {
      let ia;
      do {
        ia = Math.random();
      } while (ia >= cpArray[cpArray.length - 1]);
      interArrival.push(ia);
    }

    let arrival = 0;
    const arrivalTimes = [0];
    const iaFinalArray = [0];

    interArrival.forEach((ia) => {
      const range = ranges.find((r) => r.lower <= ia && ia <= r.upper);
      const iaFinal = range ? range.minVal : 0;
      arrival += iaFinal;
      arrivalTimes.push(arrival);
      iaFinalArray.push(iaFinal);
    });

    const CustomerDetails = [];
    let prevCp = 0;
    for (let i = 0; i < cpArray.length; i++) {
      const cpVal = UniCumulative(a, b, i);
      const iaRange = `${prevCp.toFixed(6)} - ${cpVal.toFixed(6)}`;
      CustomerDetails.push({
        CustomerNo: i + 1,
        serviceTime: serviceTimes[i],
        cpLookup: prevCp.toFixed(6),
        cp: cpVal.toFixed(6),
        min: i,
        iaRange,
        iaFinal: iaFinalArray[i],
        arrival: arrivalTimes[i],
      });
      prevCp = cpVal;
    }

    const Start_Time = Array(CustomerCount).fill(0);
    const Finish_Time = Array(CustomerCount).fill(0);
    const Turnaround_Time = Array(CustomerCount).fill(0);
    const Waiting_Time = Array(CustomerCount).fill(0);
    const Response_Time = Array(CustomerCount).fill(0);
    const assignedServers = Array(ranges.length).fill(0); 
    const serverAvailability = Array(server).fill(0);
    const serverTasks = Array(server).fill(0).map(() => []);
    const serverBusyTime = Array(server).fill(0);

    const processOrder = [...Array(CustomerCount).keys()].sort(
      (x, y) => arrivalTimes[x] - arrivalTimes[y]
    );

    processOrder.forEach((idx) => {
      let assignedServer = serverAvailability.findIndex((t) => t <= arrivalTimes[idx]);
      if (assignedServer === -1) {
        assignedServer = serverAvailability.indexOf(Math.min(...serverAvailability));
      }

      Start_Time[idx] = Math.max(serverAvailability[assignedServer], arrivalTimes[idx]);
      Finish_Time[idx] = Start_Time[idx] + serviceTimes[idx];
      Turnaround_Time[idx] = Finish_Time[idx] - arrivalTimes[idx];
      Response_Time[idx] = Start_Time[idx] - arrivalTimes[idx];
      Waiting_Time[idx] = Turnaround_Time[idx] - serviceTimes[idx];

      serverAvailability[assignedServer] = Finish_Time[idx];
      serverBusyTime[assignedServer] += serviceTimes[idx];
      serverTasks[assignedServer].push({
        start: Start_Time[idx],
        finish: Finish_Time[idx],
        process: idx,
      });assignedServers[idx] = assignedServer + 1;

    });

    let totalServiceTime=0;
    for (let i = 0; i < serviceTimes.length; i++) {
       totalServiceTime += serviceTimes[i];
    }
    const serverUtilization = serverBusyTime.map(
      (busyTime) => busyTime / totalServiceTime
    );
    const metrics = {
      avgWT: Waiting_Time.reduce((a, b) => a + b, 0) / CustomerCount,
      avgRT: Response_Time.reduce((a, b) => a + b, 0) / CustomerCount,
      avgTAT: Turnaround_Time.reduce((a, b) => a + b, 0) / CustomerCount,
      avgST: serviceTimes.reduce((a, b) => a + b, 0) / CustomerCount,
      overallUtilization: serverUtilization.reduce((a, b) => a + b, 0),
    };

    setResults({
      CustomerDetails: {
        serviceTimes,
        arrivalTimes,
        Start_Time,
        Finish_Time,
        Turnaround_Time,
        Waiting_Time,
        Response_Time,
        cpLookup: CustomerDetails.map((d) => d.cpLookup),
        cp: CustomerDetails.map((d) => d.cp),
        min: CustomerDetails.map((d) => d.min),
        iaRange: CustomerDetails.map((d) => d.iaRange),
        iaFinal: CustomerDetails.map((d) => d.iaFinal),
      },
      metrics,
      serverUtilization,
       assignedServers,
      serverTasks,
    });
  };

  return (
    <div>
      <h1>Multi-Server Simulation</h1>
      <div>
        <label> Min value (a): </label>
        <input type="number" value={a} onChange={(e) => seta(parseFloat(e.target.value))} />
        <label> Max value (b): </label>
        <input type="number" value={b} onChange={(e) => setb(parseFloat(e.target.value))} />
        <label>Number of Servers: </label>
        <input type="number" value={server} onChange={(e) => setServer(parseInt(e.target.value))} />
        <button onClick={runSimulation}>Run Simulation</button>
      </div>

      {results && (
        <>
          {/* <h2>Customer Details with IA Information</h2>
          <table border="1">
            <thead>
              <tr>
                <th>Customer #</th>
                <th>Service Time</th>
                <th>CP Lookup</th>
                <th>CP</th>
                <th>MIN</th>
                <th>IA RANGE</th>
                <th>IA FINAL</th>
                <th>ARRIVAL</th>
              </tr>
            </thead>
            <tbody>
              {results.CustomerDetails.serviceTimes.map((_, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{results.CustomerDetails.serviceTimes[i]}</td>
                  <td>{results.CustomerDetails.cpLookup[i]}</td>
                  <td>{results.CustomerDetails.cp[i]}</td>
                  <td>{results.CustomerDetails.min[i]}</td>
                  <td>{results.CustomerDetails.iaRange[i]}</td>
                  <td>{results.CustomerDetails.iaFinal[i]}</td>
                  <td>{results.CustomerDetails.arrivalTimes[i]}</td>
                </tr>
              ))}
            </tbody>
          </table> */}

          <h2>Customer Details</h2>
          <table border="1">
            <thead>
              <tr>
                <th>Customer #</th>
                <th>Arrival Time</th>
                <th>Service Time</th>
                <th>Start Time</th>
                <th>Finish Time</th>
                <th>Server</th>
                <th>Turnaround Time</th>
                <th>Waiting Time</th>
                <th>Response Time</th>
              </tr>
            </thead>
            <tbody>
              {results.CustomerDetails.arrivalTimes.map((_, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{results.CustomerDetails.arrivalTimes[i]}</td>
                  <td>{results.CustomerDetails.serviceTimes[i]}</td>
                  <td>{results.CustomerDetails.Start_Time[i]}</td>
                  <td>{results.CustomerDetails.Finish_Time[i]}</td>
                  <td>{results.assignedServers[i]}</td>
                  <td>{results.CustomerDetails.Turnaround_Time[i]}</td>
                  <td>{results.CustomerDetails.Waiting_Time[i]}</td>
                  <td>{results.CustomerDetails.Response_Time[i]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Server Utilization</h2>
          <table border="1">
            <thead>
              <tr>
                <th>Server</th>
                <th>Utilization</th>
              </tr>
            </thead>
            <tbody>
              {results.serverUtilization.map((util, i) => (
                <tr key={i}>
                  <td>Server {i + 1}</td>
                  <td>{(util * 100).toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Simulation Metrics</h2>
          <table border="1">
            <tbody>
              <tr>
                <td>Average Waiting Time</td>
                <td>{results.metrics.avgWT.toFixed(2)}</td>
              </tr>
              <tr>
                <td>Average Response Time</td>
                <td>{results.metrics.avgRT.toFixed(2)}</td>
              </tr>
              <tr>
                <td>Average Turnaround Time</td>
                <td>{results.metrics.avgTAT.toFixed(2)}</td>
              </tr>
              <tr>
                <td>Average Service Time</td>
                <td>{results.metrics.avgST.toFixed(2)}</td>
              </tr>
              <tr>
                <td>Overall Server Utilization</td>
                <td>{results.metrics.overallUtilization.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>

          <h2>Graphs</h2>

<Graph
  title="Interarrival Times"
  labels={results.CustomerDetails.iaFinal.map((_, i) => `${i + 1}`)}
  data={results.CustomerDetails.iaFinal}
/>

<Graph
  title="Arrival Times"
  labels={results.CustomerDetails.arrivalTimes.map((_, i) => `${i + 1}`)}
  data={results.CustomerDetails.arrivalTimes}
/>

<Graph
  title="Waiting Times"
  labels={results.CustomerDetails.Waiting_Time.map((_, i) => `${i + 1}`)}
  data={results.CustomerDetails.Waiting_Time}
/>

<Graph
  title="Turnaround Times"
  labels={results.CustomerDetails.Turnaround_Time.map((_, i) => `${i + 1}`)}
  data={results.CustomerDetails.Turnaround_Time}
/>

<Graph
  title="Response Times"
  labels={results.CustomerDetails.Response_Time.map((_, i) => `${i + 1}`)}
  data={results.CustomerDetails.Response_Time}
/>

<Graph
  title="Server Utilization"
  labels={results.serverUtilization.map((_, i) => `Server ${i + 1}`)}
  data={results.serverUtilization}
  type="bar"
/>

          <GanttChart serverTasks={results.serverTasks} />
        </>
      )}
    </div>
  );
}

export default MultiServerSimulation;
