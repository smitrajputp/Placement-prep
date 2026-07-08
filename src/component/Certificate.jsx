import React, { useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import certificateBg from "../assets/Certificate.jpg";

const Certificate = ({ name = "John Doe", course = "AI Preparation Assessment" }) => {

  const certificateRef = useRef(null);

  const downloadCertificate = async () => {
    const canvas = await html2canvas(certificateRef.current, { scale: 3 });
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("landscape", "mm", "a4");

    pdf.addImage(imgData, "PNG", 0, 0, 297, 210);

    pdf.save("certificate.pdf");
  };

  return (
    <div style={{ textAlign: "center" }}>
      
      <div
        ref={certificateRef}
        style={{
          width: "900px",
          height: "640px",
          margin: "auto",
          position: "relative",
          backgroundImage: `url(${certificateBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center"
        }}
      >
        {/* Name */}
        <h1
          style={{
            position: "absolute",
            top: "300px",
            width: "100%",
            textAlign: "center",
            fontSize: "42px",
            fontWeight: "700"
          }}
        >
          {name}
        </h1>

        {/* Course */}
        <p
          style={{
            position: "absolute",
            top: "380px",
            width: "100%",
            textAlign: "center",
            fontSize: "18px"
          }}
        >
          {course}
        </p>

        {/* Date */}
        <p
          style={{
            position: "absolute",
            bottom: "120px",
            left: "120px",
            fontSize: "16px"
          }}
        >
          {new Date().toLocaleDateString()}
        </p>
      </div>

      <button
        onClick={downloadCertificate}
        style={{
          marginTop: "20px",
          padding: "10px 20px",
          background: "#6366f1",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer"
        }}
      >
        Download Certificate
      </button>

    </div>
  );
};

export default Certificate;