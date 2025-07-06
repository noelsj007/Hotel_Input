/* eslint-disable react/prop-types */
import { useState } from "react";

import { Badge } from "@mui/material";
import { Dialog } from "primereact/dialog";

import InfoIcon from "@mui/icons-material/Info";

import { colors } from '../../../../Const';

function AgenciesTooltip({ selectedAgencies, agencyOptions }) {
  const [visible, setVisible] = useState(false);

  const selectedLabels = agencyOptions
    .filter((agency) => selectedAgencies.includes(agency.value))
    .map((agency) => agency.label);

  return (
    <>
      <Badge 
        badgeContent={selectedAgencies.length} 
        onClick={() => setVisible(true)} 
        style={{ cursor: "pointer", color:colors.primary }}
        >
        <InfoIcon />
      </Badge>

      <Dialog header="Agencies" visible={visible} style={{ width: '350px' }} onHide={() => setVisible(false)}>
        {selectedLabels.length === 0 ? (
          <p>No Agency selected</p>
        ) : (
          <ul>
            {selectedLabels.map((label, idx) => (
              <li key={idx}>{label}</li>
            ))}
          </ul>
        )}
      </Dialog>
    </>
  );
}

export default AgenciesTooltip;
