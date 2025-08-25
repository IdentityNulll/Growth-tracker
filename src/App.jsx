import axios from "axios";
import React, { useEffect, useState } from "react";
import "./App.css";
import AOS from "aos";
import "aos/dist/aos.css";

function App() {
  const [data, setData] = useState({});
  const [showModal, setShowModal] = useState(false);

  const [positives, setPositives] = useState([""]);
  const [negatives, setNegatives] = useState([""]);
  const [editDate, setEditDate] = useState(null); // track if editing

  useEffect(() => {
    fetchData();
    AOS.init({ duration: 800, once: true });
  }, []);

  const fetchData = () => {
    axios
      .get("http://localhost:3542/data")
      .then((response) => setData(response.data))
      .catch((err) => console.error(err));
  };

  const handleAddInput = (type) => {
    if (type === "positives") {
      setPositives([...positives, ""]);
    } else {
      setNegatives([...negatives, ""]);
    }
  };

  const handleChange = (type, index, value) => {
    if (type === "positives") {
      const newList = [...positives];
      newList[index] = value;
      setPositives(newList);
    } else {
      const newList = [...negatives];
      newList[index] = value;
      setNegatives(newList);
    }
  };

  const handleSave = async () => {
    const today = new Date().toISOString().split("T")[0];
    const targetDate = editDate || today;

    try {
      if (editDate) {
        // update existing
        await axios.put(`http://localhost:3542/data/${targetDate}`, {
          date: targetDate,
          positives: positives.filter((p) => p.trim() !== ""),
          negatives: negatives.filter((n) => n.trim() !== ""),
        });
      } else {
        // first check if this date already exists
        let existing;
        try {
          existing = await axios.get(
            `http://localhost:3542/data/${targetDate}`
          );
        } catch (err) {
          if (err.response && err.response.status === 404) {
            existing = null; // not found, safe to create
          } else {
            throw err; // real error
          }
        }

        if (
          existing &&
          existing.data &&
          Object.keys(existing.data).length > 0
        ) {
          alert("nnoo please 😅 — You already have a record for this date!");
          return;
        }

        // create new
        await axios.post("http://localhost:3542/data", {
          date: targetDate,
          positives: positives.filter((p) => p.trim() !== ""),
          negatives: negatives.filter((n) => n.trim() !== ""),
        });
      }

      setShowModal(false);
      setPositives([""]);
      setNegatives([""]);
      setEditDate(null);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (date) => {
    try {
      await axios.delete(`http://localhost:3542/data/${date}`);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (date, details) => {
    setEditDate(date);
    setPositives(details.positives);
    setNegatives(details.negatives);
    setShowModal(true);
  };

  return (
    <div className="container">
      <header>
        <h3 data-aos="fade-right">So ... ?</h3>
        <button
          data-aos="fade-left"
          className="addDay"
          onClick={() => {
            setEditDate(null);
            setPositives([""]);
            setNegatives([""]);
            setShowModal(true);
          }}
        >
          Progress right?
        </button>
      </header>

      {/* Days */}
      {Object.entries(data).map(([date, details], index) => (
        <div className="day-card" key={index} data-aos="fade-up">
          <div className="day-header">
            <h2 className="date">{date}</h2>
            <div className="actions">
              <button
                className="editBtn deleteBtn"
                onClick={() => handleEdit(date, details)}
              >
                Edit
              </button>
              <button className="deleteBtn" onClick={() => handleDelete(date)}>
                Delete
              </button>
            </div>
          </div>
          <div className="entry-row">
            <div className="column">
              <h3>Positives</h3>
              <ul>
                {details.positives.map((p, i) => (
                  <li className="positives-item" key={i} title={p}>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="column">
              <h3>Negatives</h3>
              <ul>
                {details.negatives.map((n, i) => (
                  <li className="negatives-item" key={i} title={n}>
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ))}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal" data-aos="fade-up">
            <h2>{editDate ? `Edit ${editDate}` : "Add Today’s Progress"}</h2>

            <div className="modal-section">
              <h3>Positives</h3>
              {positives.map((p, i) => (
                <input
                  key={i}
                  type="text"
                  value={p}
                  onChange={(e) => handleChange("positives", i, e.target.value)}
                  placeholder="Write a positive..."
                />
              ))}
              <button
                className="addInput"
                onClick={() => handleAddInput("positives")}
              >
                + Add Positive
              </button>
            </div>

            <div className="modal-section">
              <h3>Negatives</h3>
              {negatives.map((n, i) => (
                <input
                  key={i}
                  type="text"
                  value={n}
                  onChange={(e) => handleChange("negatives", i, e.target.value)}
                  placeholder="Write a negative..."
                />
              ))}
              <button
                className="addInput"
                onClick={() => handleAddInput("negatives")}
              >
                + Add Negative
              </button>
            </div>

            <div className="modal-actions">
              <button className="saveBtn" onClick={handleSave}>
                {editDate ? "Update" : "Save"}
              </button>
              <button
                className="cancelBtn"
                onClick={() => {
                  setShowModal(false);
                  setEditDate(null);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
