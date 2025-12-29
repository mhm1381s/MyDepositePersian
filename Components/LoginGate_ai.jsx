function LoginGate_ai({ onLogin, theme }) {
    const [username_ai, setUsername_ai] = useState('');
    const [password_ai, setPassword_ai] = useState('');
    const [role_ai, setRole_ai] = useState('اپراتور');

    const handleSubmit_ai = (e) => {
        e.preventDefault();
        if (!username_ai || !password_ai) {
            alert('لطفاً نام کاربری و رمز عبور را وارد کنید');
            return;
        }
        onLogin({ username: username_ai, role: role_ai });
    };

    return (
        <div className="login-gate_ai" dir="rtl" lang="fa">
            <div className="login-card_ai">
                <div className="login-header_ai">
                    <h1>سامانه مدیریت سپرده‌ها</h1>
                    <p>ورود به سیستم</p>
                </div>
                <form onSubmit={handleSubmit_ai} className="login-form_ai">
                    <div className="form-group_ai">
                        <label>نام کاربری</label>
                        <input 
                            type="text" 
                            value={username_ai}
                            onChange={(e) => setUsername_ai(e.target.value)}
                            placeholder="نام کاربری خود را وارد کنید"
                        />
                    </div>
                    <div className="form-group_ai">
                        <label>رمز عبور</label>
                        <input 
                            type="password" 
                            value={password_ai}
                            onChange={(e) => setPassword_ai(e.target.value)}
                            placeholder="رمز عبور خود را وارد کنید"
                        />
                    </div>
                    <div className="form-group_ai">
                        <label>نقش</label>
                        <select value={role_ai} onChange={(e) => setRole_ai(e.target.value)}>
                            <option value="اپراتور">اپراتور</option>
                            <option value="حسابدار">حسابدار</option>
                            <option value="سرپرست">سرپرست</option>
                        </select>
                    </div>
                    <button type="submit" className="btn-login_ai">ورود</button>
                </form>
            </div>
        </div>
    );
}