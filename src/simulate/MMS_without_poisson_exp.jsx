import React, { useState } from "react";
import GanttChart from "./GanttChart";
import Graph from "./Graph";


function MultiServerSimulation() {
  const [lambda, setLambda] = useState(2.96);
  const [mu, setMu] = useState(2.58);
  const [server, setServer] = useState(2);
  const [results, setResults] = useState(null);

  const poissonCumulative = (lamb, k) => {
    let cumulativeProb = 0;
    for (let x = 0; x <= k; x++) {
      const prob = (Math.exp(-lamb) * Math.pow(lamb, x)) / factorial(x);
      cumulativeProb += prob;
    }
    return cumulativeProb;
  };

  const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));

  const runSimulation = () => {
    const ranges = [];
    let previousCp = 0;
    const cpArray = [];

    let i = 0;
    let cp = 0; // Initial cumulative probability value
    while (true) {
      const nextCp = poissonCumulative(lambda, i);
      console.log(nextCp, cp);
      if (Math.abs(nextCp - cp) < 0.0000001) {
        break; // Stop if the cumulative probability change is very small
      }
      ranges.push({ lower: cp, upper: nextCp, minVal: i });
      cpArray.push(nextCp);
      cp = nextCp; // Update the cumulative probability
      i++;
    }
    console.log(cpArray.length)
    const serviceTimes = Array.from({ length: cpArray.length }, () => {
      let service;
      do {
        const randomNumber = Math.random();
        service = Math.round(-mu * Math.log(randomNumber));
      } while (service < 1);
      return service;
    });

    const interArrival = [0];
    for (let i = 1; i < cpArray.length; i++) {
      let ia;
      do {
        ia = Math.random();
      } while (ia >= cpArray[cpArray.length - 1]); //0>=[14-1] 0>[13] 2>0.999
      interArrival.push(ia);
    }

    let arrival = 0;
    const arrivalTimes = [];
    const iaFinalArray = [];

    interArrival.slice(0, cpArray.length).forEach((ia, i) => {
      // check in what range does our IA fall 
      let iaFinal = -1;
      ranges.forEach((range) => {
        if (range.lower <= ia && ia <= range.upper) { // 0<0.001 && 0.001<0.135 minVal=0 
          iaFinal = range.minVal;
        }
      });

      arrival += iaFinal;
      arrivalTimes.push(arrival);
      iaFinalArray.push(iaFinal); // Ensure iaFinal is properly set here
    });
    arrivalTimes.slice(0, cpArray.length - 1);

    const customerDetails = [];
    let previousCpForIA = 0;
    for (let i = 0; i < cpArray.length; i++) {
      const cpVal = poissonCumulative(lambda, i);
      const minVal = i;
      const iaRange = `${previousCpForIA.toFixed(6)} - ${cpVal.toFixed(6)}`;
      const iaFinal = iaFinalArray[i]; // Correctly using iaFinal from iaFinalArray

      customerDetails.push({
        customerNo: i + 1,
        serviceTime: serviceTimes[i],
        cpLookup: previousCpForIA.toFixed(6),
        cp: cpVal.toFixed(6),
        min: minVal,
        iaRange,
        iaFinal: iaFinal, // Ensure iaFinal is valid here
        arrival: arrivalTimes[i],
      });
      previousCpForIA = cpVal;
    }

    const Start_Time = Array(cpArray.length).fill(0);
    const Finish_Time = Array(cpArray.length).fill(0);
    const Turnaround_Time = Array(cpArray.length).fill(0);
    const Waiting_Time = Array(cpArray.length).fill(0);
    const Response_Time = Array(cpArray.length).fill(0);

    const serverAvailability = Array(server).fill(0);
    const serverTasks = Array(server)
      .fill(0)
      .map(() => []);
    const serverBusyTime = Array(server).fill(0);

    const processOrder = [...Array(cpArray.length).keys()].sort(
      (a, b) => arrivalTimes[a] - arrivalTimes[b]
    );

    processOrder.forEach((i) => {
      let assignedServer = -1;
      for (let s = 0; s < server; s++) {
        if (serverAvailability[s] <= arrivalTimes[i]) {
          assignedServer = s;
          break;
        }
      }

      if (assignedServer === -1) {
        assignedServer = serverAvailability.indexOf(
          Math.min(...serverAvailability)
        );
      }

      Start_Time[i] = Math.max(
        serverAvailability[assignedServer],
        arrivalTimes[i]
      );
      Finish_Time[i] = Start_Time[i] + serviceTimes[i];
      Turnaround_Time[i] = Finish_Time[i] - arrivalTimes[i];
      Response_Time[i] = Start_Time[i] - arrivalTimes[i];
      Waiting_Time[i] = Turnaround_Time[i] - serviceTimes[i];

      serverAvailability[assignedServer] = Finish_Time[i];
      serverBusyTime[assignedServer] += serviceTimes[i];

      serverTasks[assignedServer].push({
        start: Start_Time[i],
        finish: Finish_Time[i],
        process: i,
      });
      customerDetails[i].server = assignedServer + 1;
    });
    // const totalTime = Math.max(...Finish_Time); // end of last customer
    // const serverUtilization = serverBusyTime.map(
    //   (busyTime) => busyTime / totalTime
    // );
    let totalServiceTime = 0;
    for (let i = 0; i < serviceTimes.length; i++) {
      totalServiceTime += serviceTimes[i];
    }
    const serverUtilization = serverBusyTime.map(
      (busyTime) => busyTime / totalServiceTime
    );

    const metrics = {
      avgWT: Waiting_Time.reduce((a, b) => a + b) / cpArray.length,
      avgRT: Response_Time.reduce((a, b) => a + b) / cpArray.length,
      avgTAT: Turnaround_Time.reduce((a, b) => a + b) / cpArray.length,
      avgST: serviceTimes.reduce((a, b) => a + b) / cpArray.length,
      overallUtilization: serverUtilization.reduce((a, b) => a + b, 0),
    };

    setResults({
      customerDetails: {
        serviceTimes,
        arrivalTimes,
        Start_Time,
        Finish_Time,
        Turnaround_Time,
        Waiting_Time,
        Response_Time,
        cpLookup: customerDetails.map((detail) => detail.cpLookup),
        cp: customerDetails.map((detail) => detail.cp),
        min: customerDetails.map((detail) => detail.min),
        iaRange: customerDetails.map((detail) => detail.iaRange),
        iaFinal: customerDetails.map((detail) => detail.iaFinal),
        server: customerDetails.map((detail) => detail.server),

      },
      metrics,
      serverUtilization,
      serverTasks,
    });
  };

  return (
    <>
      <div>
        <h1>Multi-Server Simulation</h1>
        <div>
          <label>Lambda (λ): </label>
          <input
            type="number"
            value={lambda}
            onChange={(e) => setLambda(parseFloat(e.target.value))}
          />
          <label>Mu (μ): </label>
          <input
            type="number"
            value={mu}
            onChange={(e) => setMu(parseFloat(e.target.value))}
          />
          <label>Number of Servers: </label>
          <input
            type="number"
            value={server}
            onChange={(e) => setServer(parseInt(e.target.value))}
          />
          <button onClick={runSimulation}>Run Simulation</button>
        </div>

        {results && (
          <div>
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
                {results.customerDetails.serviceTimes.map((_, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{results.customerDetails.serviceTimes[i]}</td>
                    <td>{results.customerDetails.cpLookup[i]}</td>
                    <td>{results.customerDetails.cp[i]}</td>
                    <td>{results.customerDetails.min[i]}</td>
                    <td>{results.customerDetails.iaRange[i]}</td>
                    <td>{results.customerDetails.iaFinal[i]}</td>
                    <td>{results.customerDetails.arrivalTimes[i]}</td>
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
                {results.customerDetails.serviceTimes.map((_, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{results.customerDetails.arrivalTimes[i]}</td>
                    <td>{results.customerDetails.serviceTimes[i]}</td>
                    <td>{results.customerDetails.Start_Time[i]}</td>
                    <td>{results.customerDetails.Finish_Time[i]}</td>
                    <td>{results.customerDetails.server[i]}</td>
                    <td>{results.customerDetails.Turnaround_Time[i]}</td>
                    <td>{results.customerDetails.Waiting_Time[i]}</td>
                    <td>{results.customerDetails.Response_Time[i]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <h3>Server Utilization</h3>
            <table border="1">
              <thead>
                <tr>
                  <th>Server</th>
                  <th>Utilization</th>
                </tr>
              </thead>
              <tbody>
                {results.serverUtilization.map((utilization, i) => (
                  <tr key={i}>
                    <td>Server {i + 1}</td>
                    <td>{(utilization * 100).toFixed(0)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>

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
          </div>
        )}
      </div>

      {/* GRAPHS */}
      <div>
        {results && (
          <div>
            <h2>Graphs</h2>

            {/* Interarrival Times Graph */}
            <Graph
              title="Interarrival Times"
              labels={results.customerDetails.serviceTimes.map(
                (_, i) => `Customer ${i + 1}`
              )}
              data={results.customerDetails.iaFinal}
            />

            {/* Arrival Times Graph */}
            <Graph
              title="Arrival Times"
              labels={results.customerDetails.serviceTimes.map(
                (_, i) => `Customer ${i + 1}`
              )}
              data={results.customerDetails.arrivalTimes}
            />

            {/* Waiting Times Graph */}
            <Graph
              title="Waiting Times"
              labels={results.customerDetails.serviceTimes.map(
                (_, i) => `Customer ${i + 1}`
              )}
              data={results.customerDetails.Waiting_Time}
            />

            {/* Turnaround Times Graph */}
            <Graph
              title="Turnaround Times"
              labels={results.customerDetails.serviceTimes.map(
                (_, i) => `Customer ${i + 1}`
              )}
              data={results.customerDetails.Turnaround_Time}
            />

            {/* Response Times Graph */}
            <Graph
              title="Response Times"
              labels={results.customerDetails.serviceTimes.map(
                (_, i) => `Customer ${i + 1}`
              )}
              data={results.customerDetails.Response_Time}
            />

            {/* Server Utilization Graph */}
            <Graph
              title="Server Utilization"
              labels={results.serverUtilization.map(
                (_, i) => `Server ${i + 1}`
              )}
              data={results.serverUtilization}
              type="bar"
            />
          </div>
        )}
      </div>
      <div>
        {results && (
          <div>
            {/* Gantt Chart */}
            <GanttChart serverTasks={results.serverTasks} />

          </div>
        )}
      </div>
    </>
  );
}

export default MultiServerSimulation;
