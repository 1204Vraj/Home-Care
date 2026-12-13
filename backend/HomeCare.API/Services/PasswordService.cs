using System.Security.Cryptography;
using System.Text;

namespace HomeCare.API.Services
{
    public class PasswordService
    {
        public (string hash, string salt) CreateHash(string password)
        {
            using HMACSHA512 hmac = new HMACSHA512();

            string salt = Convert.ToBase64String(hmac.Key);

            string hash = Convert.ToBase64String(
                hmac.ComputeHash(Encoding.UTF8.GetBytes(password))
            );

            return (hash, salt);
        }

        public bool Verify(string password, string storedHash, string storedSalt)
        {
            byte[] saltBytes = Convert.FromBase64String(storedSalt);

            using HMACSHA512 hmac = new HMACSHA512(saltBytes);

            string computedHash = Convert.ToBase64String(
                hmac.ComputeHash(Encoding.UTF8.GetBytes(password))
            );

            return computedHash == storedHash;
        }
    }
}