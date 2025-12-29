function TopbarClock(){
  const [now, setNow] = React.useState(new Date());

  React.useEffect(function(){
    const id = setInterval(function(){
      setNow(new Date());
    }, 30000);
    return function(){ clearInterval(id); };
  }, []);

  const formattedDate = React.useMemo(function(){
    try {
      return new Intl.DateTimeFormat('fa-IR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }).format(now);
    } catch (e) {
      return now.toLocaleDateString('fa-IR');
    }
  }, [now]);

  const formattedTime = React.useMemo(function(){
    try {
      return new Intl.DateTimeFormat('fa-IR', {
        hour: '2-digit',
        minute: '2-digit'
      }).format(now);
    } catch (e) {
      return now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    }
  }, [now]);

  return (
    <div className="inline-flex flex-row items-center justify-center gap-2 px-2 md:px-3 py-1 rounded-full text-xs md:text-sm text-white select-none">
      <span className="leading-snug whitespace-nowrap">{formattedDate}</span>
      <span className="leading-snug font-mono tracking-widest whitespace-nowrap">{formattedTime}</span>
    </div>
  );
}
