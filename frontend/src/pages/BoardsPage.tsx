import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { Link, useNavigate } from "react-router-dom";
import { MY_BOARDS, CREATE_BOARD, DELETE_BOARD } from "../graphql/operations";
import { useAuth } from "../auth/AuthContext";
import { hueStyle } from "../ui";

interface BoardListItem {
  id: string;
  name: string;
  createdAt: string;
}

export default function BoardsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");

  const { data, loading } = useQuery(MY_BOARDS);
  const [createBoard] = useMutation(CREATE_BOARD, { refetchQueries: [MY_BOARDS] });
  const [deleteBoard] = useMutation(DELETE_BOARD, { refetchQueries: [MY_BOARDS] });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await createBoard({ variables: { name: name.trim() } });
    setName("");
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="page">
      <header className="topbar">
        <span className="brand">
          <span className="logo"><i /><i /><i /></span>
          <span className="brand-name">DevBoard</span>
        </span>
        <div className="topbar-right">
          <span className="topbar-user">
            <span className="avatar" aria-hidden="true">
              {user?.username?.[0]?.toUpperCase()}
            </span>
            {user?.username}
          </span>
          <button className="ghost" onClick={handleLogout}>Log out</button>
        </div>
      </header>

      <main className="boards-main">
        <div className="boards-head">
          <div>
            <h2>Your boards</h2>
            <p>Pick up where you left off, or start something new.</p>
          </div>
          <form className="new-board" onSubmit={handleCreate}>
            <input
              placeholder="New board name…"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <button type="submit">Create board</button>
          </form>
        </div>

        {loading ? (
          <div className="state-msg"><span className="spinner" /> Loading…</div>
        ) : (
          <div className="board-grid">
            {data?.myBoards?.map((b: BoardListItem, i: number) => (
              <div
                className="board-tile"
                key={b.id}
                style={{ ...hueStyle(b.name), animationDelay: `${i * 40}ms` }}
              >
                <Link to={`/board/${b.id}`} className="board-tile-link">
                  <h3>{b.name}</h3>
                </Link>
                <div className="board-tile-foot">
                  <small>Created {new Date(b.createdAt).toLocaleDateString()}</small>
                  <button
                    className="danger-sm"
                    onClick={() => deleteBoard({ variables: { id: b.id } })}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {data?.myBoards?.length === 0 && (
              <div className="empty">
                <b>No boards yet</b>
                Create your first one with the box above!
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
