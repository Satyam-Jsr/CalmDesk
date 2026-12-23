import React, { useState } from "react";
import { Button, Alert } from "react-bootstrap";
import { GATEWAY_URL } from "../config";
import { ButtonSpinner } from "../components";
import { useNavigate } from "react-router-dom";

const SaveNoteButton = (props: { noteId: string; noteContent: string; noteTitle?: string }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const navigate = useNavigate();

  const handleSave = async (event: any) => {
    event.preventDefault();
    setIsSaving(true);

    const { noteId, noteContent, noteTitle } = props;
    const updateNoteURL = `${GATEWAY_URL}notes/${noteId}`;

    try {
      await fetch(updateNoteURL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: noteTitle,
          content: noteContent,
        }),
      });
      navigate("/notes");
    } catch (error: any) {
      console.log(error);
      setErrorMsg(`${error.toString()} - ${updateNoteURL} - ${noteContent}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}
      <Button disabled={isSaving} onClick={handleSave}>
        {isSaving ? <ButtonSpinner /> : ""}
        {isSaving ? "Saving..." : "Save"}
      </Button>
    </>
  );
};

export { SaveNoteButton };
