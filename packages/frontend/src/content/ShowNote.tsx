import React, { useState, useEffect } from "react";
import { Form, Card } from "react-bootstrap";
import { GATEWAY_URL } from "../config";
import { DeleteNoteButton, SaveNoteButton } from "./";
import { getObjectUrl } from "../libs";
import { HomeButton, Loading, PageContainer } from "../components";
import { useNavigate, useParams } from "react-router-dom";

const ShowNote = () => {
  const { noteId } = useParams<'noteId'>();
  const [isLoading, setIsLoading] = useState(true);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [attachment, setAttachment] = useState("");
  const [attachmentURL, setAttachmentURL] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNote = async (noteId: string) => {
      setIsLoading(true);
      const fetchURL = `${GATEWAY_URL}notes/${noteId}`;

      try {
        const response = await fetch(fetchURL);
        const data = await response.json();
        setNoteTitle(data.title || "Untitled Note");
        setNoteContent(data.content);
        if (data.attachment) {
          setAttachment(data.attachment);
          setAttachmentURL(await getObjectUrl(data.attachment));
        }
      } catch (error) {
        // Navigate to 404 page, as noteId probably not present
        navigate("/404");
      } finally {
        setIsLoading(false);
      }
    };
    fetchNote(noteId || "");
  }, [noteId]);

  return (
    <PageContainer header={<HomeButton />}>
      {isLoading ? (
        <Loading />
      ) : (
        <form>
          <Form.Group controlId="title" className="mb-3">
            <Form.Label>Note Title</Form.Label>
            <Form.Control
              defaultValue={noteTitle}
              onChange={(e) => {
                setNoteTitle(e.currentTarget.value);
              }}
            />
          </Form.Group>
          <Form.Group controlId="content" className="mb-3">
            <Form.Label>Note Content</Form.Label>
            <Form.Control
              as="textarea"
              rows={6}
              defaultValue={noteContent}
              onChange={(e) => {
                const content = e.currentTarget.value;
                if (content) {
                  setNoteContent(content);
                }
              }}
            />
          </Form.Group>
          {attachmentURL && (
            <Form.Group className="mb-3">
              <Form.Label>Attachment</Form.Label>
              <div>
                <Card.Link href={attachmentURL} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-primary">
                  <span role="img" aria-label="attachment" className="mr-1">
                    📎
                  </span>
                  Download {attachment.replace(/^\d+-/, "")}
                </Card.Link>
              </div>
            </Form.Group>
          )}
          <div className="mt-4 d-flex gap-2">
            <SaveNoteButton noteId={noteId || ""} noteContent={noteContent} noteTitle={noteTitle} />
            <DeleteNoteButton noteId={noteId || ""} attachment={attachment} />
          </div>
        </form>
      )}
    </PageContainer>
  );
};

export default ShowNote;
