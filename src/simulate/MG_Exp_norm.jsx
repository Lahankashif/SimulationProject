import React, { useState } from "react";
import GanttChart from "./GanttChart";
import Graph from "./Graph";


function MultiServerMGsNormalService() {
  const [lambda, setLambda] = useState(2.96);
  const [s, setS] = useState(2);
  const [serviceMean, setServiceMean] = useState(3); // mean of normal distribution
  const [serviceStd, setServiceStd] = useState(1); // standard deviation
  const [results, setResults] = useState(null);

  const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));

  // Poisson cumulative probability
  const poissonCumulative = (lamb, k) => {
    let cp = 0;
    for (let i = 0; i <= k; i++) {
      cp += (Math.exp(-lamb) * Math.pow(lamb, i)) / factorial(i);
    }
    return cp;
  };

  // Generate normal (Gaussian) service time using Box-Muller transform
  const generateNormalServiceTime = () => {
    let u = 0,
      v = 0;
    while (u === 0) u = Math.random(); // avoid log(0)
    while (v === 0) v = Math.random();
    const standardNormal =
      Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    let serviceTime = serviceMean + serviceStd * standardNormal;
    return serviceTime < 0.1 ? 0.1 : serviceTime; // ensure positive service time
  };

  const runSimulation = () => {
    // Step 1: Create CP ranges until CP ~ 1
    const ranges = [];
    let cpPrev = 0;
    let k = 0;
    while (true) {
      const cpNext = poissonCumulative(lambda, k);
      ranges.push({ lower: cpPrev, upper: cpNext, minVal: k });
      if (cpNext >= 0.999999) break; // stop when CP ~ 1
      cpPrev = cpNext;
      k++;
    }

    // Step 2: Generate random interarrival numbers and map to IA final
    const iaRandoms = ranges.map(() => Math.random());
    const iaFinalArray = iaRandoms.map((r) => {
      const range = ranges.find((rg) => rg.lower <= r && r <= rg.upper);
      return range ? range.minVal : ranges[ranges.length - 1].minVal;
    });

    // Step 3: Generate normal service times
    const serviceTimes = iaFinalArray.map(() => generateNormalServiceTime());

    // Step 4: Generate cumulative arrival times
    const arrivalTimes = [];
    let arrival = 0;
    iaFinalArray.forEach((iaFinal) => {
      arrival += iaFinal;
      arrivalTimes.push(arrival);
    });

    // Step 5: Create Customer details for table
    const CustomerDetails = [];
    let previousCp = 0;
    for (let i = 0; i < ranges.length; i++) {
      const cpVal = poissonCumulative(lambda, i);
      const iaRange = `${previousCp.toFixed(6)} - ${cpVal.toFixed(6)}`;
      CustomerDetails.push({
        CustomerNo: i + 1,
        serviceTime: serviceTimes[i],
        cpLookup: previousCp.toFixed(6),
        cp: cpVal.toFixed(6),
        min: i,
        iaRange,
        iaFinal: iaFinalArray[i],
        arrival: arrivalTimes[i],
      });
      previousCp = cpVal;
    }

    // Step 6: Initialize server assignment arrays
    const Start_Time = Array(ranges.length).fill(0);
    const Finish_Time = Array(ranges.length).fill(0);
    const Turnaround_Time = Array(ranges.length).fill(0);
    const Waiting_Time = Array(ranges.length).fill(0);
    const Response_Time = Array(ranges.length).fill(0);
    const serverAvailability = Array(s).fill(0);
    const serverTasks = Array(s).fill(0).map(() => []);
    const serverBusyTime = Array(s).fill(0);
    const assignedServers = Array(ranges.length).fill(0); 

    // Step 7: Assign arrivals to servers
    const processOrder = [...Array(ranges.length).keys()].sort(
      (a, b) => arrivalTimes[a] - arrivalTimes[b]
    );

    processOrder.forEach((i) => {
      let assignedServer = serverAvailability.findIndex(
        (t) => t <= arrivalTimes[i]
      );
      if (assignedServer === -1) {
        assignedServer = serverAvailability.indexOf(
          Math.min(...serverAvailability)
        );
      }

      Start_Time[i] = Math.max(arrivalTimes[i], serverAvailability[assignedServer]);
      Finish_Time[i] = Start_Time[i] + serviceTimes[i];
      Turnaround_Time[i] = Finish_Time[i] - arrivalTimes[i];
      Waiting_Time[i] = Turnaround_Time[i] - serviceTimes[i];

      Response_Time[i] = Start_Time[i] - arrivalTimes[i];

      serverAvailability[assignedServer] = Finish_Time[i];
      serverBusyTime[assignedServer] += serviceTimes[i];
      serverTasks[assignedServer].push({
        start: Start_Time[i],
        finish: Finish_Time[i],
        process: i,
      });assignedServers[i] = assignedServer + 1;

    });

    // Step 8: Server utilization
    let totalServiceTime=0;
    for (let i = 0; i < serviceTimes.length; i++) {
       totalServiceTime += serviceTimes[i];
    }
    const serverUtilization = serverBusyTime.map(
      (busyTime) => busyTime / totalServiceTime
    );

    // Step 9: Metrics
    const metrics = {
      avgWT: Waiting_Time.reduce((a, b) => a + b, 0) / ranges.length,
      avgRT: Response_Time.reduce((a, b) => a + b, 0) / ranges.length,
      avgTAT: Turnaround_Time.reduce((a, b) => a + b, 0) / ranges.length,
      avgST: serviceTimes.reduce((a, b) => a + b, 0) / ranges.length,
      overallUtilization: serverUtilization.reduce((a, b) => a + b, 0),
    };

    setResults({
      CustomerDetails,
      serviceTimes,
      arrivalTimes,
      Start_Time,
      Finish_Time,
      Turnaround_Time,
      Waiting_Time,
      Response_Time,
      serverUtilization,
      serverTasks,
       assignedServers,
      metrics,
    });
  };

  return (
    <>
      <div>
        <h1>M/G/s Simulation (Normal Service Time with CP)</h1>
        <div>
          <label>Lambda (λ): </label>
          <input
            type="number"
            value={lambda}
            onChange={(e) => setLambda(parseFloat(e.target.value))}
          />
          <label>Number of Servers (s): </label>
          <input
            type="number"
            value={s}
            onChange={(e) => setS(parseInt(e.target.value))}
          />
          <label>Service Mean: </label>
          <input
            type="number"
            value={serviceMean}
            onChange={(e) => setServiceMean(parseFloat(e.target.value))}
          />
          <label>Service Std Dev: </label>
          <input
            type="number"
            value={serviceStd}
            onChange={(e) => setServiceStd(parseFloat(e.target.value))}
          />
          <button onClick={runSimulation}>Run Simulation</button>
        </div>

        {results && (
          <div>
            {/* Customer Details with IA Information */}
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
                {results.CustomerDetails.map((p, i) => (
                  <tr key={i}>
                    <td>{p.CustomerNo}</td>
                    <td>{p.serviceTime.toFixed(2)}</td>
                    <td>{p.cpLookup}</td>
                    <td>{p.cp}</td>
                    <td>{p.min}</td>
                    <td>{p.iaRange}</td>
                    <td>{p.iaFinal}</td>
                    <td>{p.arrival.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table> */}

            {/* Customer Timing Details */}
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
                {results.CustomerDetails.map((_, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{results.arrivalTimes[i].toFixed(2)}</td>
                    <td>{results.serviceTimes[i].toFixed(2)}</td>
                    <td>{results.Start_Time[i].toFixed(2)}</td>
                    <td>{results.Finish_Time[i].toFixed(2)}</td>
                    <td>{results.assignedServers[i]}</td>
                    <td>{results.Turnaround_Time[i].toFixed(2)}</td>
                    <td>{results.Waiting_Time[i].toFixed(2)}</td>
                    <td>{results.Response_Time[i].toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Server Utilization */}
            <h3>Server Utilization</h3>
            <table border="1">
              <thead>
                <tr>
                  <th>Server</th>
                  <th>Utilization</th>
                </tr>
              </thead>
              <tbody>
                {results.serverUtilization.map((u, i) => (
                  <tr key={i}>
                    <td>Server {i + 1}</td>
                    <td>{(u * 100).toFixed(0)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Simulation Metrics */}
            <h2>Simulation Metrics</h2>
            <table border="1">
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Value</th>
                </tr>
              </thead>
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
  labels={results.serviceTimes.map((_, i) => `${i + 1}`)}
  data={results.CustomerDetails.map(c => c.iaFinal)}
/>

<Graph
  title="Arrival Times"
  labels={results.arrivalTimes.map((_, i) => `${i + 1}`)}
  data={results.arrivalTimes}
/>

<Graph
  title="Waiting Times"
  labels={results.Waiting_Time.map((_, i) => `${i + 1}`)}
  data={results.Waiting_Time}
/>

<Graph
  title="Turnaround Times"
  labels={results.Turnaround_Time.map((_, i) => `${i + 1}`)}
  data={results.Turnaround_Time}
/>

<Graph
  title="Response Times"
  labels={results.Response_Time.map((_, i) => `${i + 1}`)}
  data={results.Response_Time}
/>

<Graph
  title="Server Utilization"
  labels={results.serverUtilization.map((_, i) => `Server ${i + 1}`)}
  data={results.serverUtilization}
  type="bar"
/>

            <GanttChart serverTasks={results.serverTasks} />
          </div>
        )}
      </div>
    </>
  );
}

export default MultiServerMGsNormalService;
