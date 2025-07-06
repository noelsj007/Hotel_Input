/* eslint-disable react/prop-types */
import { Dialog } from "primereact/dialog";
import RoomTariffStepper from "./RoomTariffStepper";

const AddRoomTariff = ({
  open,
  handleClose,
  form,
  showToast,
  toast,
  fetchRoomTariffs,
}) => {
  const ratesheet = JSON.parse(sessionStorage.getItem("selectedRateSheet"));

  return (
    <Dialog
      header="Create Room Tariff"
      visible={open}
      style={{ width: "80%", height: "85%" }}
      onHide={() => {
        if (!open) return;
        handleClose(false);
      }}
    >
      <RoomTariffStepper
        ratesheet={ratesheet}
        form={form}
        showToast={showToast}
        toast={toast}
        fetchRoomTariffs={fetchRoomTariffs}
        onHide={() => {
          if (!open) return;
          handleClose(false);
        }}
      />
    </Dialog>
  );
};

export default AddRoomTariff;
