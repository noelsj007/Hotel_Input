/* eslint-disable react/prop-types */
import { useState, useRef, use } from "react";

import { Dialog } from "primereact/dialog";
import { Stepper } from "primereact/stepper";
import { StepperPanel } from "primereact/stepperpanel";

import CreateRateSheet from "./CreateRateSheet";
import CreateAgePolicy from "../AgePolicy/CreateAgePolicy";
import RoomMapping from "../AutoInput/RoomMapping";
import AIRoomMapping from "../AutoInput/AIRoomMapping";

export default function RateSheetStepper({
  hotelId,
  onClose,
  open,
  fetchData,
  form,
  showToast,
  toast,
}) {
  const stepperRef = useRef(null);
  const [ratesheet, setRateSheet] = useState(null);

  const [rates, setRates] = useState([]);
  const [sharingRate, setSharingRate] = useState([]);

  const [roomTypes, setRoomTypes] = useState([]);

  const [inputMode, setInputMode] = useState("Manuel");
  const [cardIds, setCardIds] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);

  return (
    <Dialog
      header="Create Rate Sheet"
      visible={open}
      onHide={onClose}
      style={{ width: "70%", minHeight: "75%" }}
    >
      <Stepper ref={stepperRef} linear>
        <StepperPanel header="Rate Sheet">
          <CreateRateSheet
            hotelId={hotelId}
            setRateSheet={setRateSheet}
            form={form}
            fetchData={fetchData}
            showToast={showToast}
            toast={toast}
            onNext={() => stepperRef.current?.nextCallback()}
            inputMode={inputMode}
            setInputMode={setInputMode}
            setRates={setRates}
            setRoomTypes={setRoomTypes}
            cardIds={cardIds}
            setCardIds={setCardIds}
            setSharingRate={setSharingRate}
            uploadedFile={uploadedFile}
            setUploadedFile={setUploadedFile}
          />
        </StepperPanel>

        {inputMode === "API" && (
          <StepperPanel header="Auto Input Configuration">
            <RoomMapping
              rates={rates}
              setRates={setRates}
              roomTypes={roomTypes}
              ratesheet={ratesheet}
              cardIds={cardIds}
              setCardIds={setCardIds}
              showToast={showToast}
              toast={toast}
              onNext={() => stepperRef.current?.nextCallback()}
            />
          </StepperPanel>
        )}

        {inputMode === "RatesheetReader" && (
          <StepperPanel header="Auto Input Configuration">
            <AIRoomMapping
              ratesData={rates}
              setRatesData={setRates}
              HotelId={hotelId}
              ratesheet={ratesheet}
              sharingRate={sharingRate}
              onNext={() => stepperRef.current?.nextCallback()}
              uploadedFile={uploadedFile}
            />
          </StepperPanel>
        )}

        <StepperPanel header="Age Policy">
          <CreateAgePolicy
            ratesheet={ratesheet}
            onClose={onClose}
            showToast={showToast}
            toast={toast}
          />
        </StepperPanel>
      </Stepper>
    </Dialog>
  );
}
