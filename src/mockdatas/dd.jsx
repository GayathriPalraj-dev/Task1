
function Profile({ user }) {
  return (
    <div className="profile">
      <img src={user.avatar} alt="Profile" />

      <h2>{user.name}</h2>
      <p>{user.designation}</p>

      <a href={`https://${user.website}`}>
        {user.website}
      </a>

      <div className="skills">
        {user.skills.map((skill, index) => (
          <span key={index}>{skill}</span>
        ))}
      </div>

      <span className="subscription">
        {user.subscription}
      </span>

      <div className="social-links">
        {Object.entries(user.socialLinks).map(([name, link]) => (
          <a key={name} href={link} target="_blank">
            {name}
          </a>
        ))}
      </div>
    </div>
  );
}

export default Profile;
