import { useState, useRef } from "react";

import { Dialog } from "primereact/dialog";
import { Stepper } from "primereact/stepper";
import { StepperPanel } from "primereact/stepperpanel";

import RoomMapping from "./RoomMapping";
import AIRoomMapping from "./AIRoomMapping";
import SelectCard from "./SelectCard";

const AutoInput = ({
  open,
  handleClose,
  showToast,
  toast,
  fetchRoomTariffs,
}) => {
  const ratesheet =
    JSON.parse(sessionStorage.getItem("selectedRateSheet")) || {};
  const HotelId = ratesheet.Hotel.HotelId;
  const stepperRef = useRef(null);

  const [inputMode, setInputMode] = useState("API");
  const [cardIds, setCardIds] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [rates, setRates] = useState([]);
  const [sharingRate, setSharingRate] = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);

  return (
    <Dialog
      header="Import Rates"
      visible={open}
      onHide={() => handleClose()}
      style={{ width: "70%", minHeight: "75%" }}
    >
      <Stepper ref={stepperRef} linear>
        <StepperPanel header="Select Card Ids">
          <SelectCard
            hotelId={HotelId}
            setRates={setRates}
            setSharingRate={setSharingRate}
            setRoomTypes={setRoomTypes}
            ratesheet={ratesheet}
            inputMode={inputMode}
            setInputMode={setInputMode}
            cardIds={cardIds}
            setCardIds={setCardIds}
            uploadedFile={uploadedFile}
            setUploadedFile={setUploadedFile}
            showToast={showToast}
            toast={toast}
            onNext={() => stepperRef.current?.nextCallback()}
          />
        </StepperPanel>
        <StepperPanel header="Auto Input Configuration">
          {inputMode === "API" && (
            <RoomMapping
              rates={rates}
              setRates={setRates}
              roomTypes={roomTypes}
              setRoomTypes={setRoomTypes}
              ratesheet={ratesheet}
              cardIds={cardIds}
              setCardIds={setCardIds}
              showToast={showToast}
              toast={toast}
              onNext={async () => {
                const controller = new AbortController();
                await fetchRoomTariffs(controller);
                // stepperRef.current?.nextCallback();
                // handleClose()
              }}
            />
          )}
          {inputMode === "RatesheetReader" && (
            <AIRoomMapping
              HotelId={HotelId}
              ratesheet={ratesheet}
              ratesData={rates}
              setRatesData={setRates}
              sharingRate={sharingRate}
              onNext={async () => {
                const controller = new AbortController();
                await fetchRoomTariffs(controller);
                // stepperRef.current?.nextCallback();
                // handleClose()
              }}
              uploadedFile={uploadedFile}
            />
          )}
        </StepperPanel>
      </Stepper>
    </Dialog>
  );
};

export default AutoInput;
