using HomeCare.API.Data.Repositories.Interfaces;

public interface IUnitOfWork : IDisposable
{
    Task<int> SaveAsync();
}