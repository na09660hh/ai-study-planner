import { useState } from 'react';

// 오늘 날짜 기준으로 n일 뒤 날짜 문자열(YYYY-MM-DD) 생성
function getFutureDate(days) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// D-Day 숫자 계산
function calcDDay(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + 'T00:00:00');
  const diffTime = target.getTime() - today.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

function formatDDay(diff) {
  if (diff === 0) return 'D-Day';
  if (diff > 0) return `D-${diff}`;
  return `D+${Math.abs(diff)}`;
}

export default function App() {
  const [exams, setExams] = useState([
    { id: 1, name: 'CCNA', date: getFutureDate(30) },
    { id: 2, name: '캡스톤', date: getFutureDate(50) },
  ]);
  const [selectedId, setSelectedId] = useState(1);
  const [nameInput, setNameInput] = useState('');
  const [dateInput, setDateInput] = useState('');
  const [editingId, setEditingId] = useState(null);

  const activeExam = exams.find((e) => e.id === selectedId) || exams[0] || null;
  const activeDiff = activeExam ? calcDDay(activeExam.date) : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nameInput.trim() || !dateInput) return;

    if (editingId !== null) {
      setExams((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...item, name: nameInput.trim(), date: dateInput }
            : item
        )
      );
      setSelectedId(editingId);
      setEditingId(null);
    } else {
      const newExam = {
        id: Date.now(),
        name: nameInput.trim(),
        date: dateInput,
      };
      setExams((prev) => [...prev, newExam]);
      setSelectedId(newExam.id);
    }

    setNameInput('');
    setDateInput('');
  };

  const handleEdit = (exam) => {
    setEditingId(exam.id);
    setNameInput(exam.name);
    setDateInput(exam.date);
    setSelectedId(exam.id);
  };

  const handleDelete = (id) => {
    const filtered = exams.filter((e) => e.id !== id);
    setExams(filtered);
    if (selectedId === id) {
      setSelectedId(filtered[0]?.id ?? null);
    }
    if (editingId === id) {
      setEditingId(null);
      setNameInput('');
      setDateInput('');
    }
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>📚 AI 스터디 플래너</h1>
      <p style={styles.subtitle}>안녕하세요, AI 스터디 플래너입니다!</p>

      <div style={styles.card}>
        {/* 상단 연두색 D-Day 박스 */}
        <div style={styles.banner}>
          {activeExam ? (
            <>
              <div style={styles.bannerExamName}>{activeExam.name}</div>
              <div style={styles.bannerDDay}>{formatDDay(activeDiff)}</div>
              <div style={styles.bannerDesc}>
                {activeDiff > 0
                  ? `시험까지 ${activeDiff}일 남았어요`
                  : activeDiff === 0
                  ? '오늘이 바로 시험날이에요!'
                  : `시험이 ${Math.abs(activeDiff)}일 지났어요`}
              </div>
            </>
          ) : (
            <div style={styles.bannerDesc}>등록된 일정이 없습니다. 아래에서 추가해 보세요!</div>
          )}
        </div>

        {/* 일정 목록 */}
        <div style={styles.list}>
          {exams.map((exam) => {
            const diff = calcDDay(exam.date);
            const isSelected = activeExam && activeExam.id === exam.id;
            return (
              <div
                key={exam.id}
                onClick={() => setSelectedId(exam.id)}
                style={{
                  ...styles.listItem,
                  backgroundColor: isSelected ? '#F1F8E9' : '#FFFFFF',
                }}
              >
                <div style={styles.itemLeft}>
                  <span style={styles.badge}>{formatDDay(diff)}</span>
                  <div>
                    <div style={styles.itemName}>{exam.name}</div>
                    <div style={styles.itemDate}>{exam.date}</div>
                  </div>
                </div>
                <div style={styles.itemActions}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(exam);
                    }}
                    style={styles.iconBtn}
                    title="수정"
                  >
                    ✏️
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(exam.id);
                    }}
                    style={styles.iconBtn}
                    title="삭제"
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* 시험 추가 / 수정 폼 */}
        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>시험 이름</label>
          <input
            type="text"
            placeholder="예: 정보처리기사"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            style={styles.input}
          />

          <label style={styles.label}>시험 날짜</label>
          <input
            type="date"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            style={styles.input}
          />

          <button type="submit" style={styles.submitBtn}>
            {editingId !== null ? '일정 수정 완료' : '시험 추가'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#F8FAF8',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '40px 16px',
    fontFamily: "'Pretendard', 'Malgun Gothic', sans-serif",
    color: '#222222',
  },
  title: {
    fontSize: '28px',
    fontWeight: '800',
    margin: '0 0 8px 0',
  },
  subtitle: {
    fontSize: '14px',
    color: '#666666',
    margin: '0 0 24px 0',
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    backgroundColor: '#FFFFFF',
    borderRadius: '18px',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)',
    overflow: 'hidden',
  },
  banner: {
    background: 'linear-gradient(135deg, #8BC34A 0%, #689F38 100%)', // 연두색 바탕
    color: '#FFFFFF', // 흰색 글자
    textAlign: 'center',
    padding: '32px 20px',
  },
  bannerExamName: {
    fontSize: '16px',
    fontWeight: '700',
    marginBottom: '8px',
  },
  bannerDDay: {
    fontSize: '52px',
    fontWeight: '900',
    lineHeight: '1.1',
    marginBottom: '10px',
    letterSpacing: '1px',
  },
  bannerDesc: {
    fontSize: '14px',
    opacity: 0.95,
  },
  list: {
    borderBottom: '1px solid #EEEEEE',
  },
  listItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 20px',
    borderBottom: '1px solid #F2F2F2',
    cursor: 'pointer',
  },
  itemLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
  },
  badge: {
    backgroundColor: '#7CB342', // 연두색 배지
    color: '#FFFFFF', // 흰색 글자
    fontWeight: '700',
    fontSize: '13px',
    padding: '6px 14px',
    borderRadius: '999px',
    minWidth: '58px',
    textAlign: 'center',
  },
  itemName: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#222222',
  },
  itemDate: {
    fontSize: '12px',
    color: '#777777',
    marginTop: '2px',
  },
  itemActions: {
    display: 'flex',
    gap: '8px',
  },
  iconBtn: {
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    fontSize: '15px',
    color: '#666666',
    padding: '4px',
  },
  form: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#555555',
    marginBottom: '6px',
  },
  input: {
    padding: '11px 14px',
    borderRadius: '10px',
    border: '1px solid #DDDDDD',
    fontSize: '14px',
    marginBottom: '14px',
    outline: 'none',
  },
  submitBtn: {
    backgroundColor: '#7CB342', // 연두색 버튼
    color: '#FFFFFF', // 흰색 글자
    border: 'none',
    borderRadius: '10px',
    padding: '13px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
    marginTop: '4px',
  },
};
