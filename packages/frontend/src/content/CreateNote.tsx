import React, { useState, FormEvent } from "react";
import Form  from "react-bootstrap/Form";
import {Button, Alert } from "react-bootstrap";
import { GATEWAY_URL, MAX_FILE_SIZE } from "../config";
import { putObject } from "../libs";
import { HomeButton, ButtonSpinner, PageContainer } from "../components";
import { useNavigate } from "react-router-dom";

const CreateNote = (): JSX.Element => {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [file, setFile] = useState<File | undefined>();

  const navigate = useNavigate();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (file && file.size > MAX_FILE_SIZE) {
      setErrorMsg(`File can't be bigger than ${MAX_FILE_SIZE / 1000000} MB`);
      return;
    }

    setIsLoading(true);
    const createNoteURL = `${GATEWAY_URL}notes`;

    try {
      const attachment = file ? await putObject(file) : undefined;
      await fetch(createNoteURL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: noteTitle || "Untitled Note",
          content: noteContent,
          attachment,
        }),
      });
      navigate("/notes");
    } catch (error: any) {
      setErrorMsg(`${error.toString()} - ${createNoteURL} - ${noteContent}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PageContainer header={<HomeButton />}>
      <form onSubmit={handleSubmit}>
        {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}
        <Form.Group controlId="title" className="mb-3">
          <Form.Label>Note Title</Form.Label>
          <Form.Control
            placeholder="Enter Note Title"
            value={noteTitle}
            onChange={(e) => setNoteTitle(e.currentTarget.value)}
          />
        </Form.Group>
        <Form.Group controlId="content" className="mb-3">
          <Form.Label>Note Content</Form.Label>
          <Form.Control
            as="textarea"
            rows={4}
            placeholder={"Enter Note content"}
            onChange={(e) => {
              const content = e.currentTarget.value;
              if (content) {
                setNoteContent(content);
              }
            }}
          />
        </Form.Group>
        <Form.Group controlId="file" className="mb-3">
          <Form.Label>Attachment</Form.Label>
          <Form.Control
            type="file"
            onChange={(e: any) => {
              if (e.target.files && e.target.files[0]) {
                setFile(e.target.files[0]);
              }
            }}
          />
          {file && (
            <div className="text-muted small mt-1">
              Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
            </div>
          )}
        </Form.Group>
        <Button type="submit" disabled={(!noteTitle && !noteContent) || isLoading} className="mt-2">
          {isLoading ? <ButtonSpinner /> : ""}
          {isLoading ? "Creating..." : "Create"}
        </Button>
      </form>
    </PageContainer>
  );
};

export default CreateNote;
